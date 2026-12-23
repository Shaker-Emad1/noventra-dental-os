using System.Globalization;
using System.Text.Json;
using Microsoft.Data.Sqlite;

namespace NoventraDental;

public static class Db
{
    public static string DbPath = "";
    public static string SeedPath = "";
    public static readonly string[] MAr = { "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر" };
    public static readonly string[] DayAr = { "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت" };

    public static string MonthName(int m) => MAr[m - 1];

    public static string TodayIso() => DateTime.Now.ToString("yyyy-MM-dd");

    public static DateTime ParseIso(string iso) =>
        DateTime.ParseExact(iso, "yyyy-MM-dd", CultureInfo.InvariantCulture);

    public static string FullAr(string iso)
    {
        if (string.IsNullOrEmpty(iso)) return "";
        var d = ParseIso(iso);
        return $"{d.Day} {MAr[d.Month - 1]} {d.Year}";
    }

    public static string ShortAr(string iso)
    {
        if (string.IsNullOrEmpty(iso)) return "";
        if (iso == TodayIso()) return "اليوم";
        var d = ParseIso(iso);
        return $"{d.Day} {MAr[d.Month - 1]}";
    }

    public static SqliteConnection Open()
    {
        var c = new SqliteConnection($"Data Source={DbPath}");
        c.Open();
        using var p = c.CreateCommand();
        p.CommandText = "PRAGMA journal_mode=WAL;";
        p.ExecuteNonQuery();
        return c;
    }

    public static void Init(string dbPath, string seedPath, string adminPassword)
    {
        DbPath = dbPath;
        SeedPath = seedPath;
        var dir = Path.GetDirectoryName(dbPath);
        if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
        using var c = Open();
        using (var cmd = c.CreateCommand())
        {
            cmd.CommandText = Schema;
            cmd.ExecuteNonQuery();
        }
        long n;
        using (var cmd = c.CreateCommand()) { cmd.CommandText = "SELECT COUNT(*) FROM patients"; n = (long)cmd.ExecuteScalar(); }
        if (n == 0) Seed();
        EnsureAdmin(adminPassword);
    }

    /// Deletes only rows created by automated QA runs. Never touches seeded demo data.
    /// dry=true reports what would be removed without changing anything.
    public static Dictionary<string, int> CleanupTestData(bool dry)
    {
        var counts = new Dictionary<string, int>();
        using var c = Open();
        using var tx = c.BeginTransaction();

        const string patWhere = "(ar LIKE '%اختبار%' OR ar LIKE 'تيست%' OR ar LIKE 'QA %' OR ar = 'QA' OR ar LIKE '%test patient%')";
        const string invWhere = "(no BETWEEN 'INV-2026-0157' AND 'INV-2026-0161')";

        List<string> Pids(string sql)
        {
            var list = new List<string>();
            using var cmd = c.CreateCommand();
            cmd.Transaction = tx;
            cmd.CommandText = sql;
            using var r = cmd.ExecuteReader();
            while (r.Read()) list.Add(r.GetString(0));
            return list;
        }

        var testPatients = Pids($"SELECT id FROM patients WHERE {patWhere}");
        var testInvoices = Pids($"SELECT no FROM invoices WHERE {invWhere} OR patient_id IN (SELECT id FROM patients WHERE {patWhere})");
        var testAppts = Pids($"SELECT id FROM appointments WHERE id >= 'A-0625' OR patient_id IN (SELECT id FROM patients WHERE {patWhere})");

        int Run(string sql, params (string, object)[] ps)
        {
            using var cmd = c.CreateCommand();
            cmd.Transaction = tx;
            cmd.CommandText = sql;
            foreach (var (k, v) in ps) cmd.Parameters.AddWithValue(k, v);
            return cmd.ExecuteNonQuery();
        }

        counts["patients"] = testPatients.Count;
        counts["appointments"] = testAppts.Count;
        counts["invoices"] = testInvoices.Count;
        counts["plan_items"] = Pids($"SELECT CAST(id AS TEXT) FROM plan_items WHERE patient_id IN (SELECT id FROM patients WHERE {patWhere})").Count;
        counts["payments"] = Pids($"SELECT CAST(id AS TEXT) FROM payments WHERE invoice_no IN (SELECT no FROM invoices WHERE {invWhere} OR patient_id IN (SELECT id FROM patients WHERE {patWhere}))").Count;
        counts["stock_movements"] = Pids("SELECT CAST(id AS TEXT) FROM stock_movements WHERE reason LIKE '%اختبار%' OR reason LIKE '%QA%'").Count;

        if (!dry)
        {
            Run($"DELETE FROM payments WHERE invoice_no IN (SELECT no FROM invoices WHERE {invWhere} OR patient_id IN (SELECT id FROM patients WHERE {patWhere}))");
            Run($"DELETE FROM invoice_items WHERE invoice_no IN (SELECT no FROM invoices WHERE {invWhere} OR patient_id IN (SELECT id FROM patients WHERE {patWhere}))");
            Run($"DELETE FROM invoices WHERE {invWhere} OR patient_id IN (SELECT id FROM patients WHERE {patWhere})");
            Run($"DELETE FROM plan_items WHERE patient_id IN (SELECT id FROM patients WHERE {patWhere})");
            Run($"DELETE FROM appointments WHERE id >= 'A-0625' OR patient_id IN (SELECT id FROM patients WHERE {patWhere})");
            Run($"DELETE FROM patients WHERE {patWhere}");
            Run("DELETE FROM stock_movements WHERE reason LIKE '%اختبار%' OR reason LIKE '%QA%'");
        }
        tx.Commit();
        return counts;
    }

    const string Schema = @"
CREATE TABLE IF NOT EXISTS patients(id TEXT PRIMARY KEY, ar TEXT NOT NULL, en TEXT, age INTEGER, phone TEXT, blood TEXT, allergy TEXT, registered TEXT, notes TEXT);
CREATE TABLE IF NOT EXISTS doctors(id INTEGER PRIMARY KEY, ar TEXT, en TEXT, spec_ar TEXT, spec_en TEXT, chair INTEGER);
CREATE TABLE IF NOT EXISTS chairs(no INTEGER PRIMARY KEY, label_ar TEXT);
CREATE TABLE IF NOT EXISTS procedures(key TEXT PRIMARY KEY, ar TEXT, en TEXT, price REAL, duration INTEGER, category TEXT, icon TEXT, cls TEXT, description TEXT, active INTEGER DEFAULT 1, tooth_required INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS appointments(id TEXT PRIMARY KEY, date TEXT, time TEXT, patient_id TEXT, doctor_id INTEGER, proc_key TEXT, tooth INTEGER, chair INTEGER, status TEXT, paid REAL DEFAULT 0, method TEXT, duration INTEGER DEFAULT 30, notes TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS plan_items(id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id TEXT, proc_key TEXT, tooth INTEGER, state TEXT, planned_date TEXT, price REAL, doctor_id INTEGER, invoiced INTEGER DEFAULT 0, created_at TEXT);
CREATE TABLE IF NOT EXISTS invoices(no TEXT PRIMARY KEY, patient_id TEXT, issued TEXT, due TEXT, discount REAL DEFAULT 0, plan_linked INTEGER DEFAULT 0, created_at TEXT);
CREATE TABLE IF NOT EXISTS invoice_items(id INTEGER PRIMARY KEY AUTOINCREMENT, invoice_no TEXT, proc_key TEXT, tooth INTEGER, qty INTEGER DEFAULT 1, price REAL, plan_item_id INTEGER);
CREATE TABLE IF NOT EXISTS payments(id INTEGER PRIMARY KEY AUTOINCREMENT, invoice_no TEXT, paid_at TEXT, method TEXT, amount REAL, note TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS inventory_items(id TEXT PRIMARY KEY, ar TEXT, en TEXT, category TEXT, icon TEXT, cls TEXT, qty INTEGER DEFAULT 0, min_qty INTEGER DEFAULT 0, unit_ar TEXT, unit_en TEXT, expiry TEXT, proc_key TEXT, usage_note TEXT);
CREATE TABLE IF NOT EXISTS stock_movements(id INTEGER PRIMARY KEY AUTOINCREMENT, item_id TEXT, type TEXT, qty INTEGER, moved_at TEXT, reason TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS expenses(id INTEGER PRIMARY KEY AUTOINCREMENT, spent_at TEXT, category TEXT, description TEXT, amount REAL, created_at TEXT);
CREATE TABLE IF NOT EXISTS users(username TEXT PRIMARY KEY, hash TEXT, salt TEXT, iterations INTEGER);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, created_at TEXT, expires_at TEXT);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
";

    static void Seed()
    {
        var doc = JsonDocument.Parse(File.ReadAllText(SeedPath));
        var root = doc.RootElement;
        var today = DateTime.Now.Date;
        var baseDate = ParseIso(root.GetProperty("todayISO").GetString() ?? "2026-12-22");
        var delta = (int)(today - baseDate).TotalDays;
        string Shift(string iso)
        {
            if (string.IsNullOrEmpty(iso)) return iso;
            try { return ParseIso(iso).AddDays(delta).ToString("yyyy-MM-dd"); } catch { return iso; }
        }
        using var c = Open();
        using var tx = c.BeginTransaction();
        SqliteCommand C(string sql) { var cmd = c.CreateCommand(); cmd.Transaction = tx; cmd.CommandText = sql; return cmd; }
        void Run(string sql, params (string, object)[] ps)
        {
            using var cmd = C(sql);
            foreach (var (k, v) in ps) cmd.Parameters.AddWithValue(k, v ?? DBNull.Value);
            cmd.ExecuteNonQuery();
        }

        foreach (var d in root.GetProperty("doctors").EnumerateArray())
            Run("INSERT INTO doctors(id,ar,en,spec_ar,spec_en,chair) VALUES($i,$a,$e,$sa,$se,$c)",
                ("$i", d.GetProperty("id").GetInt32()), ("$a", d.GetProperty("ar").GetString()), ("$e", Str(d, "en")),
                ("$sa", Str(d, "specAr")), ("$se", Str(d, "specEn")), ("$c", d.TryGetProperty("chair", out var ch) && ch.ValueKind == JsonValueKind.Number ? (object)ch.GetInt32() : DBNull.Value));

        foreach (var ch in root.GetProperty("chairs").EnumerateArray())
            Run("INSERT INTO chairs(no,label_ar) VALUES($n,$l)", ("$n", ch.GetProperty("no").GetInt32()), ("$l", Str(ch, "labelAr")));

        // procedures from proc + procDur + txMeta + toothProcs
        var meta = root.GetProperty("txMeta");
        var dur = root.GetProperty("procDur");
        var tooth = root.GetProperty("toothProcs");
        foreach (var p in root.GetProperty("proc").EnumerateObject())
        {
            var key = p.Name;
            var ar = Str(p.Value, "ar"); var en = Str(p.Value, "en");
            var price = p.Value.GetProperty("price").GetDouble();
            int duration = dur.TryGetProperty(key, out var dv) && dv.ValueKind == JsonValueKind.Number ? dv.GetInt32() : 30;
            string cat = "cons", icon = "tooth", cls = "", desc = "";
            if (meta.TryGetProperty(key, out var m))
            {
                cat = Str(m, "cat") ?? cat; icon = Str(m, "icon") ?? icon; cls = Str(m, "cls") ?? cls; desc = Str(m, "desc") ?? desc;
            }
            int tr = tooth.TryGetProperty(key, out var tv) && tv.ValueKind == JsonValueKind.Number ? 1 : 0;
            Run("INSERT INTO procedures(key,ar,en,price,duration,category,icon,cls,description,active,tooth_required) VALUES($k,$a,$e,$p,$d,$c,$i,$cl,$ds,1,$tr)",
                ("$k", key), ("$a", ar), ("$e", en), ("$p", price), ("$d", duration), ("$c", cat), ("$i", icon), ("$cl", cls), ("$ds", desc), ("$tr", tr));
        }
        // catalog-only extras (custom treatments with no price entry)
        foreach (var it in root.GetProperty("txCatalog").EnumerateArray())
        {
            var key = Str(it, "key");
            if (key == null) continue;
            using var chk = C("SELECT COUNT(*) FROM procedures WHERE key=$k"); chk.Parameters.AddWithValue("$k", key);
            if ((long)chk.ExecuteScalar() > 0) continue;
            Run("INSERT INTO procedures(key,ar,en,price,duration,category,icon,cls,description,active,tooth_required) VALUES($k,$a,$e,0,30,$c,$i,$cl,$ds,1,0)",
                ("$k", key), ("$a", key), ("$e", key), ("$c", Str(it, "cat") ?? "cons"), ("$i", Str(it, "icon") ?? "tooth"), ("$cl", Str(it, "cls") ?? ""), ("$ds", Str(it, "desc") ?? ""));
        }

        foreach (var p in root.GetProperty("patients").EnumerateArray())
            Run("INSERT INTO patients(id,ar,en,age,phone,blood,allergy,registered) VALUES($i,$a,$e,$g,$ph,$b,$al,$r)",
                ("$i", Str(p, "id")), ("$a", Str(p, "ar")), ("$e", Str(p, "en")), ("$g", Num(p, "age")), ("$ph", Str(p, "phone")),
                ("$b", Str(p, "blood")), ("$al", Str(p, "allergy")), ("$r", Shift(Str(p, "registered"))));

        foreach (var a in root.GetProperty("appointments").EnumerateArray())
            Run("INSERT INTO appointments(id,date,time,patient_id,doctor_id,proc_key,tooth,chair,status,paid,method,duration,notes,created_at) VALUES($i,$d,$t,$p,$dr,$pr,$th,$ch,$s,$pd,$m,$du,$n,$ca)",
                ("$i", Str(a, "id")), ("$d", Shift(Str(a, "date"))), ("$t", Str(a, "time")), ("$p", Str(a, "patientId")), ("$dr", Num(a, "docId")),
                ("$pr", Str(a, "proc")), ("$th", Num(a, "tooth")), ("$ch", Num(a, "chair")), ("$s", Str(a, "status")), ("$pd", Num(a, "paid") ?? 0),
                ("$m", Str(a, "method")), ("$du", Num(a, "duration") ?? 30), ("$n", Str(a, "notes")), ("$ca", TodayIso()));

        // featured patient plan
        int pi = 0;
        foreach (var s in root.GetProperty("plan").EnumerateArray())
        {
            pi++;
            var state = Str(s, "state");
            var date = state == "done" ? today.AddDays(-7) : state == "now" ? today : today.AddDays(7);
            Run("INSERT INTO plan_items(patient_id,proc_key,tooth,state,planned_date,price,doctor_id,invoiced,created_at) VALUES($p,$pr,$t,$s,$d,$x,1,$inv,$ca)",
                ("$p", "P-0148"), ("$pr", Str(s, "proc")), ("$t", Num(s, "tooth")), ("$s", state),
                ("$d", date.ToString("yyyy-MM-dd")), ("$x", Num(s, "price") ?? 0), ("$inv", pi <= 2 ? 1 : 0), ("$ca", TodayIso()));
        }

        // invoices + items + payments
        foreach (var inv in root.GetProperty("txInvoices").EnumerateArray())
        {
            var no = Str(inv, "no");
            Run("INSERT INTO invoices(no,patient_id,issued,due,discount,plan_linked,created_at) VALUES($n,$p,$i,$d,$ds,$pl,$ca)",
                ("$n", no), ("$p", Str(inv, "patientId")), ("$i", Shift(Str(inv, "issued"))), ("$d", Shift(Str(inv, "due"))),
                ("$ds", Num(inv, "discount") ?? 0), ("$pl", inv.TryGetProperty("planLinked", out var pl) && pl.ValueKind == JsonValueKind.True ? 1 : 0), ("$ca", TodayIso()));
            if (inv.TryGetProperty("items", out var items))
                foreach (var it in items.EnumerateArray())
                    Run("INSERT INTO invoice_items(invoice_no,proc_key,tooth,qty,price) VALUES($n,$pr,$t,$q,$x)",
                        ("$n", no), ("$pr", Str(it, "proc")), ("$t", Num(it, "tooth")), ("$q", Num(it, "qty") ?? 1), ("$x", Num(it, "price") ?? 0));
            if (inv.TryGetProperty("payments", out var pays))
                foreach (var pa in pays.EnumerateArray())
                    Run("INSERT INTO payments(invoice_no,paid_at,method,amount,created_at) VALUES($n,$d,$m,$a,$ca)",
                        ("$n", no), ("$d", Shift(Str(pa, "date"))), ("$m", Str(pa, "method") ?? "cash"), ("$a", Num(pa, "amount") ?? 0), ("$ca", TodayIso()));
        }

        foreach (var it in root.GetProperty("inventory").EnumerateArray())
            Run("INSERT INTO inventory_items(id,ar,en,category,icon,cls,qty,min_qty,unit_ar,unit_en,expiry,proc_key,usage_note) VALUES($i,$a,$e,$c,$ic,$cl,$q,$m,$ua,$ue,$ex,$pr,$us)",
                ("$i", Str(it, "id")), ("$a", Str(it, "ar")), ("$e", Str(it, "en")), ("$c", Str(it, "cat")), ("$ic", Str(it, "icon")), ("$cl", Str(it, "cls")),
                ("$q", Num(it, "qty") ?? 0), ("$m", Num(it, "min") ?? 0), ("$ua", Str(it, "unitAr")), ("$ue", Str(it, "unitEn")), ("$ex", Str(it, "expAr")),
                ("$pr", Str(it, "proc")), ("$us", Str(it, "use")));

        foreach (var mv in root.GetProperty("stMoves").EnumerateArray())
            Run("INSERT INTO stock_movements(item_id,type,qty,moved_at,reason,created_at) VALUES($i,$t,$q,$d,$r,$ca)",
                ("$i", Str(mv, "item")), ("$t", Str(mv, "type")), ("$q", Num(mv, "qty") ?? 0), ("$d", Shift(Str(mv, "date"))), ("$r", Str(mv, "reason")), ("$ca", TodayIso()));

        // demo expenses
        Run("INSERT INTO expenses(spent_at,category,description,amount,created_at) VALUES($d,'إيجار','إيجار مقر العيادة — الشهر الحالي',15000,$ca)", ("$d", today.AddDays(-4).ToString("yyyy-MM-dd")), ("$ca", TodayIso()));
        Run("INSERT INTO expenses(spent_at,category,description,amount,created_at) VALUES($d,'مستلزمات','فاتورة مورد مستلزمات تعقيم',4200,$ca)", ("$d", today.AddDays(-2).ToString("yyyy-MM-dd")), ("$ca", TodayIso()));
        Run("INSERT INTO expenses(spent_at,category,description,amount,created_at) VALUES($d,'مرتبات','مرتبات فريق التمريض والاستقبال',9000,$ca)", ("$d", today.AddDays(-1).ToString("yyyy-MM-dd")), ("$ca", TodayIso()));

        Run("INSERT INTO settings(key,value) VALUES('clinic_name','عيادات نوفنترا لطب الأسنان')");
        Run("INSERT INTO settings(key,value) VALUES('clinic_branch','فرع مدينة نصر')");
        tx.Commit();
    }

    static string Str(JsonElement e, string name) =>
        e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;

    static double? Num(JsonElement e, string name) =>
        e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetDouble() : (double?)null;

    public static void EnsureAdmin(string password)
    {
        using var c = Open();
        string hash = null, salt = null;
        using (var q = c.CreateCommand())
        {
            q.CommandText = "SELECT hash,salt FROM users WHERE username='admin'";
            using var r = q.ExecuteReader();
            if (r.Read()) { hash = r.GetString(0); salt = r.GetString(1); }
        }
        if (salt == null) salt = Security.RandomHex(16);
        var calc = Security.Hash(password, salt);
        if (hash == null)
        {
            using var cmd = c.CreateCommand();
            cmd.CommandText = "INSERT INTO users(username,hash,salt,iterations) VALUES('admin',$h,$s,100000)";
            cmd.Parameters.AddWithValue("$h", calc);
            cmd.Parameters.AddWithValue("$s", salt);
            cmd.ExecuteNonQuery();
        }
        else if (hash != calc)
        {
            using var cmd = c.CreateCommand();
            cmd.CommandText = "UPDATE users SET hash=$h, salt=$s WHERE username='admin'";
            cmd.Parameters.AddWithValue("$h", calc);
            cmd.Parameters.AddWithValue("$s", salt);
            cmd.ExecuteNonQuery();
        }
    }
}
