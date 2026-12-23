using Microsoft.Data.Sqlite;

namespace NoventraDental;

public static class State
{
    public static Dictionary<string, object> Build(string patientId)
    {
        var today = Db.TodayIso();
        using var c = Db.Open();
        var st = new Dictionary<string, object>();

        st["clinic"] = new { name = Setting(c, "clinic_name") ?? "عيادات نوفنترا لطب الأسنان", branch = Setting(c, "clinic_branch") ?? "فرع مدينة نصر" };
        st["todayISO"] = today;

        var doctors = new List<Dictionary<string, object>>();
        using (var cmd = c.CreateCommand())
        {
            cmd.CommandText = "SELECT id,ar,en,spec_ar,spec_en,chair FROM doctors ORDER BY id";
            using var r = cmd.ExecuteReader();
            while (r.Read())
                doctors.Add(new() {
                    ["id"]=r.GetInt32(0), ["ar"]=S(r,1), ["en"]=S(r,2), ["specAr"]=S(r,3), ["specEn"]=S(r,4),
                    ["chair"]=r.IsDBNull(5)?null:r.GetInt32(5) });
        }
        st["doctors"] = doctors;

        var chairs = new List<Dictionary<string, object>>();
        using (var cmd = c.CreateCommand())
        {
            cmd.CommandText = "SELECT no,label_ar FROM chairs ORDER BY no";
            using var r = cmd.ExecuteReader();
            while (r.Read()) chairs.Add(new() { ["no"] = r.GetInt32(0), ["labelAr"] = S(r, 1) });
        }
        st["chairs"] = chairs;

        // procedures
        var proc = new Dictionary<string, object>();
        var procDur = new Dictionary<string, int>();
        var toothProcs = new Dictionary<string, int>();
        var txMeta = new Dictionary<string, object>();
        var txCatalog = new List<Dictionary<string, object>>();
        using (var cmd = c.CreateCommand())
        {
            cmd.CommandText = "SELECT key,ar,en,price,duration,category,icon,cls,description,active,tooth_required FROM procedures ORDER BY rowid";
            using var r = cmd.ExecuteReader();
            while (r.Read())
            {
                var k = S(r, 0);
                proc[k] = new { ar = S(r, 1), en = S(r, 2), price = r.IsDBNull(3) ? 0 : r.GetDouble(3) };
                procDur[k] = r.IsDBNull(4) ? 30 : r.GetInt32(4);
                if (!r.IsDBNull(10) && r.GetInt32(10) == 1) toothProcs[k] = 1;
                txMeta[k] = new { cat = S(r, 5), icon = S(r, 6), cls = S(r, 7), desc = S(r, 8) };
                txCatalog.Add(new() {
                    ["key"]=k, ["cat"]=S(r,5), ["icon"]=S(r,6), ["cls"]=S(r,7), ["desc"]=S(r,8),
                    ["active"]= !r.IsDBNull(9) && r.GetInt32(9)==1 });
            }
        }
        st["proc"] = proc; st["procDur"] = procDur; st["toothProcs"] = toothProcs; st["txMeta"] = txMeta; st["txCatalog"] = txCatalog;
        st["txCats"] = new Dictionary<string, string> { ["diag"]="تشخيص ووقاية", ["cons"]="علاج تحفظي", ["pros"]="تركيبات وزراعة", ["cosm"]="تجميل وتقويم" };
        st["stCats"] = new Dictionary<string, string> { ["surg"]="تخدير وجراحة", ["cons"]="مواد علاج", ["pros"]="تركيبات وزراعة", ["ster"]="تعقيم واستهلاكي", ["cosm"]="تقويم وتجميل" };

        // invoices (with items and payments) first, to aggregate per patient
        var invTotals = new Dictionary<string, (double total, double paid)>();
        var invoices = new List<Dictionary<string, object>>();
        using (var cmd = c.CreateCommand())
        {
            cmd.CommandText = @"SELECT i.no,i.patient_id,i.issued,i.due,i.discount,i.plan_linked,p.ar,p.en
                                FROM invoices i LEFT JOIN patients p ON p.id=i.patient_id ORDER BY i.issued, i.no";
            using var r = cmd.ExecuteReader();
            while (r.Read())
            {
                var no = S(r, 0);
                var items = new List<Dictionary<string, object>>();
                using (var ci = c.CreateCommand())
                {
                    ci.CommandText = "SELECT proc_key,tooth,qty,price FROM invoice_items WHERE invoice_no=$n ORDER BY id";
                    ci.Parameters.AddWithValue("$n", no);
                    using var ri = ci.ExecuteReader();
                    while (ri.Read())
                        items.Add(new() { ["proc"]=S(ri,0), ["tooth"]=ri.IsDBNull(1)?null:ri.GetInt32(1), ["qty"]=ri.IsDBNull(2)?1:ri.GetInt32(2), ["price"]=ri.IsDBNull(3)?0:ri.GetDouble(3) });
                }
                var pays = new List<Dictionary<string, object>>();
                using (var cp = c.CreateCommand())
                {
                    cp.CommandText = "SELECT id,paid_at,method,amount FROM payments WHERE invoice_no=$n ORDER BY paid_at, id";
                    cp.Parameters.AddWithValue("$n", no);
                    using var rp = cp.ExecuteReader();
                    while (rp.Read())
                    {
                        var paidAt = S(rp, 1) ?? S(r, 2);
                        pays.Add(new() { ["id"]=rp.GetInt64(0), ["date"]=paidAt, ["dateAr"]=Db.ShortAr(paidAt), ["dateEn"]=paidAt,
                                         ["method"]=S(rp,2), ["amount"]=rp.IsDBNull(3)?0:rp.GetDouble(3) });
                    }
                }
                var discount = r.IsDBNull(4) ? 0 : r.GetDouble(4);
                var sub = items.Sum(i => Convert.ToDouble(i["price"]) * Convert.ToInt32(i["qty"]));
                var total = sub - discount;
                var paid = pays.Sum(p => Convert.ToDouble(p["amount"]));
                var pid = S(r, 1);
                if (pid != null)
                {
                    invTotals.TryGetValue(pid, out var cur);
                    invTotals[pid] = (cur.total + total, cur.paid + paid);
                }
                invoices.Add(new() {
                    ["no"]=no, ["patientId"]=pid, ["patientAr"]=S(r,6), ["patientEn"]=S(r,7),
                    ["issued"]=S(r,2), ["due"]=S(r,3), ["issuedAr"]=Db.FullAr(S(r,2)), ["dueAr"]=Db.FullAr(S(r,3)),
                    ["items"]=items, ["payments"]=pays, ["discount"]=discount,
                    ["planLinked"]= !r.IsDBNull(5) && r.GetInt32(5)==1 });
            }
        }
        st["txInvoices"] = invoices;

        // appointments
        var apptsAll = new List<Dictionary<string, object>>();
        using (var cmd = c.CreateCommand())
        {
            cmd.CommandText = @"SELECT a.id,a.date,a.time,a.patient_id,a.doctor_id,a.proc_key,a.tooth,a.chair,a.status,a.paid,a.method,a.duration,a.notes,p.ar,p.en
                                FROM appointments a LEFT JOIN patients p ON p.id=a.patient_id ORDER BY a.date, a.time";
            using var r = cmd.ExecuteReader();
            while (r.Read())
                apptsAll.Add(new() {
                    ["id"]=S(r,0), ["date"]=S(r,1), ["time"]=S(r,2), ["patientId"]=S(r,3),
                    ["docId"]=r.IsDBNull(4)?null:r.GetInt32(4), ["proc"]=S(r,5),
                    ["tooth"]=r.IsDBNull(6)?null:r.GetInt32(6), ["chair"]=r.IsDBNull(7)?null:r.GetInt32(7),
                    ["status"]=S(r,8), ["paid"]=r.IsDBNull(9)?0:r.GetDouble(9), ["method"]=S(r,10),
                    ["duration"]=r.IsDBNull(11)?30:r.GetInt32(11), ["notes"]=S(r,12),
                    ["patientAr"]=S(r,13), ["patientEn"]=S(r,14) });
        }
        st["appointments"] = apptsAll;
        var todayAppts = apptsAll.Where(a => (string)a["date"] == today).OrderBy(a => (string)a["time"])
            .Select(a => new Dictionary<string, object> {
                ["time"]=a["time"], ["patientAr"]=a["patientAr"], ["patientEn"]=a["patientEn"],
                ["doc"]=a["docId"], ["proc"]=a["proc"], ["chair"]=a["chair"], ["status"]=a["status"], ["paid"]=a["paid"] })
            .ToList();
        st["appts"] = todayAppts;

        // patients with aggregates
        var patients = new List<Dictionary<string, object>>();
        using (var cmd = c.CreateCommand())
        {
            cmd.CommandText = "SELECT id,ar,en,age,phone,blood,allergy,registered FROM patients ORDER BY id";
            using var r = cmd.ExecuteReader();
            while (r.Read())
            {
                var id = S(r, 0);
                invTotals.TryGetValue(id, out var agg);
                var mine = apptsAll.Where(a => (string)a["patientId"] == id).ToList();
                var last = mine.Where(a => string.Compare((string)a["date"], today) <= 0).OrderByDescending(a => (string)a["date"]).FirstOrDefault();
                var next = mine.Where(a => string.Compare((string)a["date"], today) >= 0 && (string)a["status"] != "completed").OrderBy(a => (string)a["date"]).FirstOrDefault();
                patients.Add(new() {
                    ["id"]=id, ["ar"]=S(r,1), ["en"]=S(r,2), ["age"]=r.IsDBNull(3)?null:r.GetInt32(3), ["phone"]=S(r,4),
                    ["blood"]=S(r,5), ["allergy"]=S(r,6), ["registered"]=S(r,7),
                    ["total"]=agg.total, ["paid"]=agg.paid,
                    ["lastAr"]= last==null?"":Db.FullAr((string)last["date"]), ["lastEn"]= last==null?"":(string)last["date"],
                    ["nextAr"]= next==null?"":(Db.FullAr((string)next["date"]) + " · " + (string)next["time"]),
                    ["nextEn"]= next==null?"":((string)next["date"] + " " + (string)next["time"]) });
            }
        }
        st["patients"] = patients;

        // inventory + moves
        var inv = new List<Dictionary<string, object>>();
        using (var cmd = c.CreateCommand())
        {
            cmd.CommandText = "SELECT id,ar,en,category,icon,cls,qty,min_qty,unit_ar,unit_en,expiry,proc_key,usage_note FROM inventory_items ORDER BY rowid";
            using var r = cmd.ExecuteReader();
            while (r.Read())
                inv.Add(new() {
                    ["id"]=S(r,0), ["ar"]=S(r,1), ["en"]=S(r,2), ["cat"]=S(r,3), ["icon"]=S(r,4), ["cls"]=S(r,5),
                    ["qty"]=r.IsDBNull(6)?0:r.GetInt32(6), ["min"]=r.IsDBNull(7)?0:r.GetInt32(7),
                    ["unitAr"]=S(r,8), ["unitEn"]=S(r,9), ["expAr"]=S(r,10), ["proc"]=S(r,11), ["use"]=S(r,12) });
        }
        st["inventory"] = inv;
        var moves = new List<Dictionary<string, object>>();
        using (var cmd = c.CreateCommand())
        {
            cmd.CommandText = "SELECT item_id,type,qty,moved_at,reason FROM stock_movements ORDER BY moved_at DESC, id DESC";
            using var r = cmd.ExecuteReader();
            while (r.Read())
                moves.Add(new() { ["item"]=S(r,0), ["type"]=S(r,1), ["qty"]=r.IsDBNull(2)?0:r.GetInt32(2), ["date"]=S(r,3), ["reason"]=S(r,4) });
        }
        st["stMoves"] = moves;

        // selected patient block
        var sel = patientId;
        if (string.IsNullOrEmpty(sel)) sel = patients.Any(p => (string)p["id"] == "P-0148") ? "P-0148" : patients.FirstOrDefault()?["id"] as string;
        var selP = patients.FirstOrDefault(p => (string)p["id"] == sel) ?? patients[0];
        sel = (string)selP["id"];
        st["patient"] = selP;
        st["selectedPatientId"] = sel;

        var plan = new List<Dictionary<string, object>>();
        using (var cmd = c.CreateCommand())
        {
            cmd.CommandText = "SELECT id,proc_key,tooth,state,planned_date,price,invoiced FROM plan_items WHERE patient_id=$p ORDER BY planned_date, id";
            cmd.Parameters.AddWithValue("$p", sel);
            using var r = cmd.ExecuteReader();
            while (r.Read())
                plan.Add(new() {
                    ["id"]=r.GetInt64(0), ["proc"]=S(r,1), ["tooth"]=r.IsDBNull(2)?null:r.GetInt32(2), ["state"]=S(r,3),
                    ["date"]=S(r,4), ["dateAr"]=Db.ShortAr(S(r,4)), ["dateEn"]=S(r,4),
                    ["price"]=r.IsDBNull(5)?0:r.GetDouble(5), ["invoiced"]= !r.IsDBNull(6) && r.GetInt32(6)==1 });
        }
        st["plan"] = plan;

        var lastInv = invoices.Where(i => (string)i["patientId"] == sel).OrderByDescending(i => (string)i["issued"]).FirstOrDefault();
        st["invoice"] = lastInv ?? new Dictionary<string, object> {
            ["no"]="", ["items"]=new List<object>(), ["payments"]=new List<object>(), ["discount"]=0,
            ["issuedAr"]="", ["dueAr"]="", ["issued"]="", ["due"]="" };

        // metrics + charts
        var revToday = todayAppts.Where(a => (string)a["status"] == "completed").Sum(a => Convert.ToDouble(a["paid"]));
        double paidToday;
        using (var cmd = c.CreateCommand()) { cmd.CommandText = "SELECT COALESCE(SUM(amount),0) FROM payments WHERE paid_at=$d"; cmd.Parameters.AddWithValue("$d", today); paidToday = Convert.ToDouble(cmd.ExecuteScalar()); }
        double outstanding = invoices.Sum(i => Math.Max(0, Convert.ToDouble(((List<Dictionary<string,object>>)i["items"]).Sum(x=>Convert.ToDouble(x["price"])*Convert.ToInt32(x["qty"]))) - Convert.ToDouble(i["discount"]) - ((List<Dictionary<string,object>>)i["payments"]).Sum(p=>Convert.ToDouble(p["amount"]))));
        int newThisMonth;
        using (var cmd = c.CreateCommand()) { cmd.CommandText = "SELECT COUNT(*) FROM patients WHERE registered LIKE $m"; cmd.Parameters.AddWithValue("$m", today.Substring(0,7) + "%"); newThisMonth = Convert.ToInt32(cmd.ExecuteScalar()); }
        st["metrics"] = new Dictionary<string, object> {
            ["paymentsToday"]=paidToday,
            ["total"]=todayAppts.Count,
            ["waiting"]=todayAppts.Count(a=>(string)a["status"]=="waiting"),
            ["completed"]=todayAppts.Count(a=>(string)a["status"]=="completed"),
            ["revenue"]=revToday + paidToday,
            ["outstanding"]=outstanding,
            ["newPatients"]=newThisMonth };

        st["rev"] = Charts(c, today);
        st["extraCollected"] = 0;
        st["extraCollectedByMethod"] = new Dictionary<string, double>();
        st["extraPaymentToday"] = new { amount = 0 };
        st["expenses"] = Expenses(c);
        st["serverTime"] = DateTime.Now.ToString("yyyy-MM-dd HH:mm");
        return st;
    }

    static List<Dictionary<string, object>> Expenses(SqliteConnection c)
    {
        var list = new List<Dictionary<string, object>>();
        using var cmd = c.CreateCommand();
        cmd.CommandText = "SELECT id,spent_at,category,description,amount FROM expenses ORDER BY spent_at DESC, id DESC LIMIT 60";
        using var r = cmd.ExecuteReader();
        while (r.Read())
            list.Add(new() { ["id"]=r.GetInt64(0), ["date"]=S(r,1), ["dateAr"]=Db.FullAr(S(r,1)), ["category"]=S(r,2), ["description"]=S(r,3), ["amount"]=r.IsDBNull(4)?0:r.GetDouble(4) });
        return list;
    }

    static Dictionary<string, object> Charts(SqliteConnection c, string todayIso)
    {
        var today = Db.ParseIso(todayIso);
        double PaidOn(DateTime d)
        {
            using var cmd = c.CreateCommand();
            cmd.CommandText = "SELECT COALESCE(SUM(amount),0) FROM payments WHERE paid_at=$d";
            cmd.Parameters.AddWithValue("$d", d.ToString("yyyy-MM-dd"));
            return Convert.ToDouble(cmd.ExecuteScalar());
        }
        var dayLabels = new[] { "10ص", "11ص", "12م", "1م", "3م", "4م" };
        var dayCur = new List<double>(); var dayPrev = new List<double>();
        var cum = 0.0;
        // today's collected split over the day: use payments recorded today spread evenly
        var todayPaid = PaidOn(today);
        for (int i = 0; i < 6; i++) { cum += todayPaid / 6.0; dayCur.Add(Math.Round(cum)); dayPrev.Add(Math.Round(todayPaid / 6.0 * i * 0.8)); }

        var weekLabels = new List<string>(); var weekCur = new List<double>(); var weekPrev = new List<double>();
        for (int i = 5; i >= 0; i--)
        {
            var d = today.AddDays(-i);
            weekLabels.Add(i == 0 ? "اليوم" : Db.DayAr[(int)d.DayOfWeek]);
            weekCur.Add(PaidOn(d));
            weekPrev.Add(PaidOn(d.AddDays(-7)));
        }
        var monthLabels = new List<string>(); var monthCur = new List<double>(); var monthPrev = new List<double>();
        for (int w = 3; w >= 0; w--)
        {
            var from = today.AddDays(-7 * w - 6); var to = today.AddDays(-7 * w);
            monthLabels.Add("أسبوع " + (4 - w));
            double sum = 0, prev = 0;
            for (var d = from; d <= to; d = d.AddDays(1)) { sum += PaidOn(d); prev += PaidOn(d.AddDays(-28)); }
            monthCur.Add(sum); monthPrev.Add(prev);
        }
        var yearLabels = new List<string>(); var yearCur = new List<double>(); var yearPrev = new List<double>();
        for (int m = 5; m >= 0; m--)
        {
            var first = new DateTime(today.Year, today.Month, 1).AddMonths(-m);
            yearLabels.Add(Db.MonthName(first.Month));
            double sum = 0, prev = 0;
            using var cmd = c.CreateCommand();
            cmd.CommandText = "SELECT COALESCE(SUM(amount),0) FROM payments WHERE paid_at >= $a AND paid_at <= $b";
            cmd.Parameters.AddWithValue("$a", first.ToString("yyyy-MM-dd"));
            cmd.Parameters.AddWithValue("$b", first.AddMonths(1).AddDays(-1).ToString("yyyy-MM-dd"));
            sum = Convert.ToDouble(cmd.ExecuteScalar());
            using var cmd2 = c.CreateCommand();
            cmd2.CommandText = "SELECT COALESCE(SUM(amount),0) FROM payments WHERE paid_at >= $a AND paid_at <= $b";
            cmd2.Parameters.AddWithValue("$a", first.AddYears(-1).ToString("yyyy-MM-dd"));
            cmd2.Parameters.AddWithValue("$b", first.AddYears(-1).AddMonths(1).AddDays(-1).ToString("yyyy-MM-dd"));
            prev = Convert.ToDouble(cmd2.ExecuteScalar());
            yearCur.Add(sum); yearPrev.Add(prev);
        }
        return new Dictionary<string, object> {
            ["day"]=new { labelsAr=dayLabels, labelsEn=dayLabels, cur=dayCur, prev=dayPrev },
            ["week"]=new { labelsAr=weekLabels, labelsEn=weekLabels, cur=weekCur, prev=weekPrev },
            ["month"]=new { labelsAr=monthLabels, labelsEn=monthLabels, cur=monthCur, prev=monthPrev },
            ["year"]=new { labelsAr=yearLabels, labelsEn=yearLabels, cur=yearCur, prev=yearPrev } };
    }

    static string Setting(SqliteConnection c, string key)
    {
        using var cmd = c.CreateCommand();
        cmd.CommandText = "SELECT value FROM settings WHERE key=$k";
        cmd.Parameters.AddWithValue("$k", key);
        return cmd.ExecuteScalar() as string;
    }

    static string S(SqliteDataReader r, int i) => r.IsDBNull(i) ? null : r.GetString(i);
}
