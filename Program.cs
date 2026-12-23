using System.Text.Json;
using Microsoft.Data.Sqlite;
using NoventraDental;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.AddSimpleConsole(o => o.SingleLine = true);
var app = builder.Build();

var root = app.Environment.ContentRootPath;
var dataDir = Environment.GetEnvironmentVariable("DENTAL_DATA_DIR");
if (string.IsNullOrEmpty(dataDir)) dataDir = Path.Combine(root, "App_Data");
try
{
    Directory.CreateDirectory(dataDir);
    var probe = Path.Combine(dataDir, ".write-test");
    File.WriteAllText(probe, "ok");
    File.Delete(probe);
}
catch (Exception ex)
{
    app.Logger.LogWarning(ex, "App_Data not writable, falling back to temp dir");
    dataDir = Path.Combine(Path.GetTempPath(), "noventra-dental");
    Directory.CreateDirectory(dataDir);
}
var dbPath = Path.Combine(dataDir, "dental.db");
var seedPath = Path.Combine(root, "seed.json");
if (!File.Exists(seedPath)) seedPath = Path.Combine(AppContext.BaseDirectory, "seed.json");
var adminPassword = Environment.GetEnvironmentVariable("ADMIN_PASSWORD");
if (string.IsNullOrEmpty(adminPassword)) adminPassword = "Noventra@2026";

Db.Init(dbPath, seedPath, adminPassword);
app.Logger.LogInformation("DB at {db}", dbPath);

var jsonOpts = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase, WriteIndented = false };
var demoEnv = Environment.GetEnvironmentVariable("DEMO_MODE");
var demoMode = !(demoEnv == "0" || string.Equals(demoEnv, "false", StringComparison.OrdinalIgnoreCase));
app.Logger.LogInformation("Demo mode (auth disabled): {demo}", demoMode);

string Token(HttpContext ctx) => ctx.Request.Cookies["noventra_session"] ?? "";
bool Authed(HttpContext ctx) => Security.ValidSession(Token(ctx));

app.Use(async (ctx, next) =>
{
    var path = ctx.Request.Path.Value ?? "/";
    if (demoMode) { await next(); return; }
    var isPublic = path.StartsWith("/login") || path.StartsWith("/api/login") || path.StartsWith("/api/health")
        || path == "/app.css" || path == "/app.js" || path == "/api.js" || path.StartsWith("/assets/") || path.StartsWith("/favicon");
    if (isPublic) { await next(); return; }
    if (!Authed(ctx))
    {
        if (path.StartsWith("/api/")) { ctx.Response.StatusCode = 401; await ctx.Response.WriteAsJsonAsync(new { error = "unauthorized" }); return; }
        ctx.Response.Redirect("/login.html"); return;
    }
    await next();
});

app.UseDefaultFiles();
app.UseStaticFiles();

// cache-busting: static files get ?v=<asset version> that changes whenever an asset changes
string AssetVersion()
{
    var dir = Path.Combine(root, "wwwroot");
    long ticks = 0;
    foreach (var f in new[] { "app.js", "api.js", "app.css" })
    {
        var fp = Path.Combine(dir, f);
        if (File.Exists(fp)) ticks = Math.Max(ticks, File.GetLastWriteTimeUtc(fp).Ticks);
    }
    return ticks == 0 ? "1" : ticks.ToString("x");
}
var assetVer = AssetVersion();
string Versioned(string html) => html
    .Replace("href=\"/app.css\"", "href=\"/app.css?v=" + assetVer + "\"")
    .Replace("src=\"/app.js\"", "src=\"/app.js?v=" + assetVer + "\"")
    .Replace("src=\"/api.js\"", "src=\"/api.js?v=" + assetVer + "\"");
app.MapGet("/", () =>
{
    var idx = Path.Combine(root, "wwwroot", "index.html");
    return Results.Content(Versioned(File.ReadAllText(idx)), "text/html; charset=utf-8");
});
app.MapGet("/login.html", () =>
{
    var lg = Path.Combine(root, "wwwroot", "login.html");
    return Results.Content(Versioned(File.ReadAllText(lg)), "text/html; charset=utf-8");
});

// owner-only cleanup of rows created by automated tests; refuses to run without the key
app.MapPost("/api/admin/cleanup-test-data", (HttpContext ctx) =>
{
    var key = ctx.Request.Headers["X-Cleanup-Key"].ToString();
    var expected = Environment.GetEnvironmentVariable("CLEANUP_KEY");
    if (string.IsNullOrWhiteSpace(expected)) expected = Environment.GetEnvironmentVariable("ADMIN_PASSWORD") ?? adminPassword;
    if (string.IsNullOrWhiteSpace(key) || key != expected)
        return Results.Json(new { error = "مفتاح التنظيف غير صحيح" }, statusCode: 403);
    var dry = ctx.Request.Query["dry"].ToString() == "1";
    var counts = Db.CleanupTestData(dry);
    return Results.Json(new { dry, deleted = counts });
});

app.MapGet("/api/me", () => Results.Json(new { username = "admin", name = "مدير العيادة", role = "owner", demoMode = true }));

app.MapGet("/api/health", () => Results.Json(new { ok = true, time = DateTime.Now.ToString("s") }));

app.MapPost("/api/login", async (HttpContext ctx) =>
{
    var body = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    var user = body.TryGetProperty("username", out var u) ? u.GetString() : "";
    var pass = body.TryGetProperty("password", out var p) ? p.GetString() : "";
    if (!string.Equals(user, "admin", StringComparison.OrdinalIgnoreCase) || !Security.Check(pass ?? ""))
        return Results.Json(new { error = "بيانات الدخول غير صحيحة" }, statusCode: 401);
    var token = Security.NewSession();
    ctx.Response.Cookies.Append("noventra_session", token, new CookieOptions
    {
        HttpOnly = true, SameSite = SameSiteMode.Lax, Secure = ctx.Request.IsHttps,
        Expires = DateTimeOffset.UtcNow.AddDays(14), Path = "/"
    });
    return Results.Json(new { ok = true });
});

app.MapPost("/api/logout", (HttpContext ctx) =>
{
    Security.DropSession(Token(ctx));
    ctx.Response.Cookies.Delete("noventra_session");
    return Results.Json(new { ok = true });
});

app.MapGet("/api/state", (HttpContext ctx) =>
{
    var pid = ctx.Request.Query["patient"].ToString();
    var state = State.Build(string.IsNullOrWhiteSpace(pid) ? null : pid);
    return Results.Json(state, jsonOpts);
});

app.MapPost("/api/patients", async (HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    if (!PhoneOk(Str(b, "phone") ?? ""))
        return Results.Json(new { error = "رقم الموبايل غير صحيح — اكتبه بصيغة 01xxxxxxxxx أو +20 1xx xxx xxxx." }, statusCode: 400);
    using var c = Db.Open();
    string id;
    using (var cmd = c.CreateCommand())
    {
        cmd.CommandText = "SELECT COALESCE(MAX(CAST(SUBSTR(id,3) AS INTEGER)),0)+1 FROM patients";
        id = "P-" + ((long)cmd.ExecuteScalar()).ToString("0000");
    }
    using (var cmd = c.CreateCommand())
    {
        cmd.CommandText = @"INSERT INTO patients(id,ar,en,age,phone,blood,allergy,registered,notes)
                            VALUES($i,$a,$e,$g,$p,$b,$al,$r,$n)";
        cmd.Parameters.AddWithValue("$i", id);
        cmd.Parameters.AddWithValue("$a", Str(b, "ar") ?? "");
        cmd.Parameters.AddWithValue("$e", Str(b, "en") ?? Str(b, "ar") ?? "");
        cmd.Parameters.AddWithValue("$g", Num(b, "age") ?? 30);
        cmd.Parameters.AddWithValue("$p", Str(b, "phone") ?? "");
        cmd.Parameters.AddWithValue("$b", Str(b, "blood") ?? "—");
        cmd.Parameters.AddWithValue("$al", (object)Str(b, "allergy") ?? DBNull.Value);
        cmd.Parameters.AddWithValue("$r", Db.TodayIso());
        cmd.Parameters.AddWithValue("$n", (object)Str(b, "notes") ?? DBNull.Value);
        cmd.ExecuteNonQuery();
    }
    return Results.Json(new { ok = true, id });
});

app.MapPut("/api/patients/{id}", async (string id, HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    using var c = Db.Open();
    using var cmd = c.CreateCommand();
    cmd.CommandText = @"UPDATE patients SET ar=COALESCE($a,ar), en=COALESCE($e,en), age=COALESCE($g,age),
                        phone=COALESCE($p,phone), blood=COALESCE($b,blood), allergy=$al, notes=COALESCE($n,notes) WHERE id=$i";
    cmd.Parameters.AddWithValue("$a", (object)Str(b, "ar") ?? DBNull.Value);
    cmd.Parameters.AddWithValue("$e", (object)Str(b, "en") ?? DBNull.Value);
    cmd.Parameters.AddWithValue("$g", (object)Num(b, "age") ?? DBNull.Value);
    cmd.Parameters.AddWithValue("$p", (object)Str(b, "phone") ?? DBNull.Value);
    cmd.Parameters.AddWithValue("$b", (object)Str(b, "blood") ?? DBNull.Value);
    cmd.Parameters.AddWithValue("$al", b.TryGetProperty("allergy", out _) ? ((object)Str(b, "allergy") ?? DBNull.Value) : DBNull.Value);
    cmd.Parameters.AddWithValue("$n", (object)Str(b, "notes") ?? DBNull.Value);
    cmd.Parameters.AddWithValue("$i", id);
    cmd.ExecuteNonQuery();
    return Results.Json(new { ok = true, id });
});

app.MapPost("/api/appointments", async (HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    using var c = Db.Open();
    var date = Str(b, "date") ?? Db.TodayIso();
    var time = Str(b, "time") ?? "10:00";
    var chair = (int)(Num(b, "chair") ?? 0);
    var doctorId = (int)(Num(b, "doctorId") ?? 0);
    var proc = Str(b, "proc") ?? "check";
    var duration = (int)(Num(b, "duration") ?? 30);

    // ---- rules ----
    if (string.Compare(date, Db.TodayIso(), StringComparison.Ordinal) < 0)
        return Results.Json(new { error = "لا يمكن الحجز في تاريخ سابق — اختر اليوم أو يومًا قادمًا." }, statusCode: 400);
    if (Db.ParseIso(date).DayOfWeek == DayOfWeek.Friday)
        return Results.Json(new { error = "العيادة مغلقة يوم الجمعة — اختر من السبت إلى الخميس." }, statusCode: 400);
    if (!TimeSpan.TryParse(time, out var start))
        return Results.Json(new { error = "صيغة الوقت غير صحيحة." }, statusCode: 400);
    var open = new TimeSpan(9, 0, 0);
    var close = new TimeSpan(20, 30, 0);
    if (date == Db.TodayIso() && start <= DateTime.Now.TimeOfDay)
        return Results.Json(new { error = "الوقت ده عدّى — اختر وقتًا بعد الآن." }, statusCode: 400);
    if (start < open || start + TimeSpan.FromMinutes(duration) > close)
        return Results.Json(new { error = "الموعد خارج ساعات العمل (9:00 ص — 8:30 م)." }, statusCode: 400);
    if (chair < 1 || chair > 4)
        return Results.Json(new { error = "اختر كرسيًا من 1 إلى 4." }, statusCode: 400);

    // conflict: same chair or same doctor, overlapping [start, start+duration)
    using (var q = c.CreateCommand())
    {
        q.CommandText = @"SELECT id,time,duration,chair,doctor_id FROM appointments
                          WHERE date=$d AND status NOT IN ('cancelled','noshow')";
        q.Parameters.AddWithValue("$d", date);
        using var r = q.ExecuteReader();
        while (r.Read())
        {
            if (!TimeSpan.TryParse(r.IsDBNull(1) ? "00:00" : r.GetString(1), out var other)) continue;
            var otherDur = r.IsDBNull(2) ? 30 : r.GetInt32(2);
            var overlap = start < other + TimeSpan.FromMinutes(otherDur) && other < start + TimeSpan.FromMinutes(duration);
            if (!overlap) continue;
            var otherChair = r.IsDBNull(3) ? 0 : r.GetInt32(3);
            var otherDoc = r.IsDBNull(4) ? 0 : r.GetInt32(4);
            if (otherChair == chair)
                return Results.Json(new { error = $"الكرسي {chair} محجوز في {r.GetString(1)} — اختر وقتًا أو كرسيًا آخر." }, statusCode: 409);
            if (otherDoc == doctorId && doctorId > 0)
                return Results.Json(new { error = $"الطبيب محجوز في {r.GetString(1)} — اختر وقتًا أو طبيبًا آخر." }, statusCode: 409);
        }
    }

    var patientId = Str(b, "patientId");
    if (string.IsNullOrEmpty(patientId))
    {
        if (!PhoneOk(Str(b, "phone") ?? ""))
            return Results.Json(new { error = "مريض جديد يحتاج رقم موبايل صحيح بصيغة 01xxxxxxxxx." }, statusCode: 400);
        using var mk = c.CreateCommand();
        mk.CommandText = "SELECT COALESCE(MAX(CAST(SUBSTR(id,3) AS INTEGER)),0)+1 FROM patients";
        patientId = "P-" + ((long)mk.ExecuteScalar()).ToString("0000");
        using var ins = c.CreateCommand();
        ins.CommandText = "INSERT INTO patients(id,ar,en,age,phone,blood,allergy,registered) VALUES($i,$a,$e,30,$p,'—',$al,$r)";
        ins.Parameters.AddWithValue("$i", patientId);
        ins.Parameters.AddWithValue("$a", Str(b, "patientAr") ?? "");
        ins.Parameters.AddWithValue("$e", Str(b, "patientEn") ?? Str(b, "patientAr") ?? "");
        ins.Parameters.AddWithValue("$p", Str(b, "phone") ?? "");
        ins.Parameters.AddWithValue("$al", (object)Str(b, "allergy") ?? DBNull.Value);
        ins.Parameters.AddWithValue("$r", Db.TodayIso());
        ins.ExecuteNonQuery();
    }
    string apptId;
    using (var mk = c.CreateCommand())
    {
        mk.CommandText = "SELECT COALESCE(MAX(CAST(SUBSTR(id,3) AS INTEGER)),0)+1 FROM appointments";
        apptId = "A-" + ((long)mk.ExecuteScalar()).ToString("0000");
    }
    using (var cmd = c.CreateCommand())
    {
        cmd.CommandText = @"INSERT INTO appointments(id,date,time,patient_id,doctor_id,proc_key,tooth,chair,status,paid,method,duration,notes,created_at)
                            VALUES($i,$d,$t,$p,$dr,$pr,$th,$ch,'confirmed',0,NULL,$du,$n,$ca)";
        cmd.Parameters.AddWithValue("$i", apptId);
        cmd.Parameters.AddWithValue("$d", date);
        cmd.Parameters.AddWithValue("$t", time);
        cmd.Parameters.AddWithValue("$p", patientId);
        cmd.Parameters.AddWithValue("$dr", doctorId);
        cmd.Parameters.AddWithValue("$pr", proc);
        cmd.Parameters.AddWithValue("$th", (object)Num(b, "tooth") ?? DBNull.Value);
        cmd.Parameters.AddWithValue("$ch", chair);
        cmd.Parameters.AddWithValue("$du", duration);
        cmd.Parameters.AddWithValue("$n", (object)Str(b, "notes") ?? DBNull.Value);
        cmd.Parameters.AddWithValue("$ca", Db.TodayIso());
        cmd.ExecuteNonQuery();
    }
    return Results.Json(new { ok = true, id = apptId, patientId });
});

app.MapPost("/api/appointments/{id}/status", async (string id, HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    var status = Str(b, "status") ?? "confirmed";
    using var c = Db.Open();
    string proc = null;
    using (var q = c.CreateCommand())
    {
        q.CommandText = "SELECT proc_key, status FROM appointments WHERE id=$i";
        q.Parameters.AddWithValue("$i", id);
        using var r = q.ExecuteReader();
        if (!r.Read()) return Results.Json(new { error = "الموعد غير موجود." }, statusCode: 404);
        proc = r.IsDBNull(0) ? null : r.GetString(0);
    }
    using (var cmd = c.CreateCommand())
    {
        cmd.CommandText = "UPDATE appointments SET status=$s WHERE id=$i";
        cmd.Parameters.AddWithValue("$s", status);
        cmd.Parameters.AddWithValue("$i", id);
        cmd.ExecuteNonQuery();
    }
    // completing a session consumes the inventory items linked to that procedure
    var consumed = new List<object>();
    if (status == "completed" && !string.IsNullOrEmpty(proc))
    {
        using var q = c.CreateCommand();
        q.CommandText = "SELECT id, qty, unit_ar FROM inventory_items WHERE proc_key=$p AND qty > 0";
        q.Parameters.AddWithValue("$p", proc);
        var items = new List<(string id, int qty, string unit)>();
        using (var r = q.ExecuteReader())
            while (r.Read()) items.Add((r.GetString(0), r.GetInt32(1), r.IsDBNull(2) ? "" : r.GetString(2)));
        foreach (var it in items)
        {
            using (var m = c.CreateCommand())
            {
                m.CommandText = "UPDATE inventory_items SET qty = qty - 1 WHERE id=$i";
                m.Parameters.AddWithValue("$i", it.id);
                m.ExecuteNonQuery();
            }
            using (var m = c.CreateCommand())
            {
                m.CommandText = "INSERT INTO stock_movements(item_id,type,qty,moved_at,reason,created_at) VALUES($i,'out',1,$d,$r,$ca)";
                m.Parameters.AddWithValue("$i", it.id);
                m.Parameters.AddWithValue("$d", Db.TodayIso());
                m.Parameters.AddWithValue("$r", $"استهلاك جلسة {proc} — موعد {id}");
                m.Parameters.AddWithValue("$ca", Db.TodayIso());
                m.ExecuteNonQuery();
            }
            consumed.Add(new { item = it.id, qty = 1 });
        }
    }
    return Results.Json(new { ok = true, id, status, consumed });
});

app.MapPost("/api/procedures", async (HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    var key = Str(b, "key");
    if (string.IsNullOrWhiteSpace(key)) key = "custom" + DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString("x");
    using var c = Db.Open();
    using var cmd = c.CreateCommand();
    cmd.CommandText = @"INSERT INTO procedures(key,ar,en,price,duration,category,icon,cls,description,active,tooth_required)
                        VALUES($k,$a,$e,$p,$d,$c,$i,$cl,$ds,$ac,$tr)
                        ON CONFLICT(key) DO UPDATE SET ar=$a,en=$e,price=$p,duration=$d,category=$c,description=$ds,active=$ac,tooth_required=$tr";
    cmd.Parameters.AddWithValue("$k", key);
    cmd.Parameters.AddWithValue("$a", Str(b, "ar") ?? key);
    cmd.Parameters.AddWithValue("$e", Str(b, "en") ?? Str(b, "ar") ?? key);
    cmd.Parameters.AddWithValue("$p", Num(b, "price") ?? 0);
    cmd.Parameters.AddWithValue("$d", Num(b, "duration") ?? 30);
    cmd.Parameters.AddWithValue("$c", Str(b, "category") ?? "cons");
    cmd.Parameters.AddWithValue("$i", Str(b, "icon") ?? "tooth");
    cmd.Parameters.AddWithValue("$cl", Str(b, "cls") ?? "");
    cmd.Parameters.AddWithValue("$ds", Str(b, "desc") ?? "");
    cmd.Parameters.AddWithValue("$ac", b.TryGetProperty("active", out var a) && a.ValueKind == JsonValueKind.True ? 1 : (b.TryGetProperty("active", out var a2) && a2.ValueKind == JsonValueKind.False ? 0 : 1));
    cmd.Parameters.AddWithValue("$tr", b.TryGetProperty("toothRequired", out var t) && t.ValueKind == JsonValueKind.True ? 1 : 0);
    cmd.ExecuteNonQuery();
    return Results.Json(new { ok = true, key });
});

app.MapPost("/api/plans", async (HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    var patientId = Str(b, "patientId");
    var proc = Str(b, "proc");
    if (string.IsNullOrEmpty(patientId)) return Results.Json(new { error = "اختر المريض أولًا." }, statusCode: 400);
    if (string.IsNullOrEmpty(proc)) return Results.Json(new { error = "اختر العلاج." }, statusCode: 400);
    using var c = Db.Open();
    double price = Num(b, "price") ?? 0;
    if (price == 0)
    {
        using var pc = c.CreateCommand();
        pc.CommandText = "SELECT price FROM procedures WHERE key=$k";
        pc.Parameters.AddWithValue("$k", proc);
        price = Convert.ToDouble(pc.ExecuteScalar() ?? 0.0);
    }
    using var cmd = c.CreateCommand();
    cmd.CommandText = @"INSERT INTO plan_items(patient_id,proc_key,tooth,state,planned_date,price,doctor_id,invoiced,created_at)
                        VALUES($p,$pr,$t,'approved',$d,$x,$dr,0,$ca)";
    cmd.Parameters.AddWithValue("$p", patientId);
    cmd.Parameters.AddWithValue("$pr", proc);
    cmd.Parameters.AddWithValue("$t", (object)Num(b, "tooth") ?? DBNull.Value);
    cmd.Parameters.AddWithValue("$d", Str(b, "plannedDate") ?? Db.TodayIso());
    cmd.Parameters.AddWithValue("$x", price);
    cmd.Parameters.AddWithValue("$dr", Num(b, "doctorId") ?? 1);
    cmd.Parameters.AddWithValue("$ca", Db.TodayIso());
    cmd.ExecuteNonQuery();
    long id;
    using (var q = c.CreateCommand()) { q.CommandText = "SELECT last_insert_rowid()"; id = (long)q.ExecuteScalar(); }
    return Results.Json(new { ok = true, id });
});

app.MapDelete("/api/plans/{id}", (long id) =>
{
    using var c = Db.Open();
    int invoiced;
    using (var q = c.CreateCommand())
    {
        q.CommandText = "SELECT invoiced FROM plan_items WHERE id=$i";
        q.Parameters.AddWithValue("$i", id);
        var v = q.ExecuteScalar();
        if (v == null) return Results.Json(new { error = "الخطوة غير موجودة." }, statusCode: 404);
        invoiced = Convert.ToInt32(v);
    }
    if (invoiced == 1)
        return Results.Json(new { error = "لا يمكن حذف خطوة مفوترة — الغِ الفاتورة أولًا." }, statusCode: 409);
    using var cmd = c.CreateCommand();
    cmd.CommandText = "DELETE FROM plan_items WHERE id=$i";
    cmd.Parameters.AddWithValue("$i", id);
    cmd.ExecuteNonQuery();
    return Results.Json(new { ok = true, id });
});

app.MapPut("/api/plans/{id}", async (long id, HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    using var c = Db.Open();
    using var cmd = c.CreateCommand();
    cmd.CommandText = "UPDATE plan_items SET state=COALESCE($s,state) WHERE id=$i";
    cmd.Parameters.AddWithValue("$s", (object)Str(b, "state") ?? DBNull.Value);
    cmd.Parameters.AddWithValue("$i", id);
    cmd.ExecuteNonQuery();
    return Results.Json(new { ok = true, id });
});

app.MapPost("/api/invoices", async (HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    var patientId = Str(b, "patientId");
    if (string.IsNullOrEmpty(patientId)) return Results.Json(new { error = "اختر المريض أولًا." }, statusCode: 400);
    if (!b.TryGetProperty("items", out var items) || items.ValueKind != JsonValueKind.Array || items.GetArrayLength() == 0)
        return Results.Json(new { error = "الفاتورة لازم تحتوي بندًا واحدًا على الأقل." }, statusCode: 400);
    var discount = Num(b, "discount") ?? 0;
    using var c = Db.Open();

    // resolve items first so the discount can be validated against the real subtotal
    var resolved = new List<(long planId, string proc, double? tooth, double qty, double price)>();
    foreach (var it in items.EnumerateArray())
    {
        long planId = (long)(Num(it, "planId") ?? 0);
        double price = Num(it, "price") ?? 0;
        if (planId > 0)
        {
            using var pq = c.CreateCommand();
            pq.CommandText = "SELECT price, invoiced FROM plan_items WHERE id=$i";
            pq.Parameters.AddWithValue("$i", planId);
            using var pr = pq.ExecuteReader();
            if (!pr.Read()) return Results.Json(new { error = "خطوة خطة غير موجودة." }, statusCode: 400);
            if (pr.GetInt32(1) == 1) return Results.Json(new { error = "خطوة الخطة مفوترة بالفعل." }, statusCode: 409);
            price = pr.IsDBNull(0) ? 0 : pr.GetDouble(0);
        }
        resolved.Add((planId, Str(it, "proc") ?? "check", Num(it, "tooth"), Num(it, "qty") ?? 1, price));
    }
    var sub = resolved.Sum(x => x.price * x.qty);
    if (discount < 0) return Results.Json(new { error = "الخصم لا يكون بالسالب." }, statusCode: 400);
    if (discount >= sub) return Results.Json(new { error = $"الخصم ({discount:0}) لازم يكون أقل من إجمالي البنود ({sub:0})." }, statusCode: 400);
    if (sub <= 0) return Results.Json(new { error = "إجمالي الفاتورة لازم يكون أكبر من صفر." }, statusCode: 400);

    int year = DateTime.Now.Year;
    string no;
    using (var q = c.CreateCommand())
    {
        q.CommandText = "SELECT COALESCE(MAX(CAST(SUBSTR(no,10) AS INTEGER)),0)+1 FROM invoices WHERE no LIKE $p";
        q.Parameters.AddWithValue("$p", $"INV-{year}-%");
        no = $"INV-{year}-" + ((long)q.ExecuteScalar()).ToString("0000");
    }
    using var tx = c.BeginTransaction();
    using (var cmd = c.CreateCommand())
    {
        cmd.Transaction = tx;
        cmd.CommandText = "INSERT INTO invoices(no,patient_id,issued,due,discount,plan_linked,created_at) VALUES($n,$p,$i,$d,$ds,1,$ca)";
        cmd.Parameters.AddWithValue("$n", no);
        cmd.Parameters.AddWithValue("$p", patientId);
        cmd.Parameters.AddWithValue("$i", Db.TodayIso());
        cmd.Parameters.AddWithValue("$d", Str(b, "due") ?? Db.TodayIso());
        cmd.Parameters.AddWithValue("$ds", discount);
        cmd.Parameters.AddWithValue("$ca", Db.TodayIso());
        cmd.ExecuteNonQuery();
    }
    foreach (var it in resolved)
    {
        using var cmd = c.CreateCommand();
        cmd.Transaction = tx;
        cmd.CommandText = "INSERT INTO invoice_items(invoice_no,proc_key,tooth,qty,price,plan_item_id) VALUES($n,$pr,$t,$q,$x,$pl)";
        cmd.Parameters.AddWithValue("$n", no);
        cmd.Parameters.AddWithValue("$pr", it.proc);
        cmd.Parameters.AddWithValue("$t", (object)it.tooth ?? DBNull.Value);
        cmd.Parameters.AddWithValue("$q", it.qty);
        cmd.Parameters.AddWithValue("$x", it.price);
        cmd.Parameters.AddWithValue("$pl", it.planId > 0 ? (object)it.planId : DBNull.Value);
        cmd.ExecuteNonQuery();
        if (it.planId > 0)
        {
            using var up = c.CreateCommand();
            up.Transaction = tx;
            up.CommandText = "UPDATE plan_items SET invoiced=1 WHERE id=$i";
            up.Parameters.AddWithValue("$i", it.planId);
            up.ExecuteNonQuery();
        }
    }
    tx.Commit();
    return Results.Json(new { ok = true, no, total = sub - discount });
});

app.MapPost("/api/payments", async (HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    var no = Str(b, "invoiceNo");
    var amount = Num(b, "amount") ?? 0;
    var method = Str(b, "method") ?? "cash";
    using var c = Db.Open();
    double due;
    using (var q = c.CreateCommand())
    {
        q.CommandText = @"SELECT (SELECT COALESCE(SUM(price*qty),0) FROM invoice_items WHERE invoice_no=$n) - discount -
                          (SELECT COALESCE(SUM(amount),0) FROM payments WHERE invoice_no=$n) FROM invoices WHERE no=$n";
        q.Parameters.AddWithValue("$n", no);
        var v = q.ExecuteScalar();
        if (v == null || v == DBNull.Value) return Results.Json(new { error = "الفاتورة غير موجودة" }, statusCode: 404);
        due = Convert.ToDouble(v);
    }
    if (amount <= 0 || amount > due + 0.001)
        return Results.Json(new { error = $"المبلغ يجب أن يكون بين 1 و{due:0}" }, statusCode: 400);
    using (var cmd = c.CreateCommand())
    {
        cmd.CommandText = "INSERT INTO payments(invoice_no,paid_at,method,amount,created_at) VALUES($n,$d,$m,$a,$ca)";
        cmd.Parameters.AddWithValue("$n", no);
        cmd.Parameters.AddWithValue("$d", Db.TodayIso());
        cmd.Parameters.AddWithValue("$m", method);
        cmd.Parameters.AddWithValue("$a", amount);
        cmd.Parameters.AddWithValue("$ca", Db.TodayIso());
        cmd.ExecuteNonQuery();
    }
    return Results.Json(new { ok = true, remaining = due - amount });
});

app.MapPost("/api/payments/{id}/void", (long id) =>
{
    using var c = Db.Open();
    using var cmd = c.CreateCommand();
    cmd.CommandText = "DELETE FROM payments WHERE id=$i";
    cmd.Parameters.AddWithValue("$i", id);
    var n = cmd.ExecuteNonQuery();
    return Results.Json(new { ok = n > 0, id });
});

app.MapPost("/api/inventory/moves", async (HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    var itemId = Str(b, "itemId");
    if (string.IsNullOrEmpty(itemId)) return Results.Json(new { error = "اختر الصنف." }, statusCode: 400);
    var type = Str(b, "type") ?? "out";
    var qty = (int)(Num(b, "qty") ?? 0);
    var reason = Str(b, "reason") ?? "";
    using var c = Db.Open();
    int cur;
    using (var q = c.CreateCommand())
    {
        q.CommandText = "SELECT qty FROM inventory_items WHERE id=$i";
        q.Parameters.AddWithValue("$i", itemId);
        var v = q.ExecuteScalar();
        if (v == null) return Results.Json(new { error = "الصنف غير موجود" }, statusCode: 404);
        cur = Convert.ToInt32(v);
    }
    if (qty <= 0) return Results.Json(new { error = "الكمية يجب أن تكون أكبر من صفر" }, statusCode: 400);
    if (type == "out" && qty > cur) return Results.Json(new { error = $"الصادر أكبر من الرصيد المتاح ({cur})" }, statusCode: 400);
    using var tx = c.BeginTransaction();
    using (var cmd = c.CreateCommand())
    {
        cmd.Transaction = tx;
        cmd.CommandText = "UPDATE inventory_items SET qty = qty + $d WHERE id=$i";
        cmd.Parameters.AddWithValue("$d", type == "in" ? qty : -qty);
        cmd.Parameters.AddWithValue("$i", itemId);
        cmd.ExecuteNonQuery();
    }
    using (var cmd = c.CreateCommand())
    {
        cmd.Transaction = tx;
        cmd.CommandText = "INSERT INTO stock_movements(item_id,type,qty,moved_at,reason,created_at) VALUES($i,$t,$q,$d,$r,$ca)";
        cmd.Parameters.AddWithValue("$i", itemId);
        cmd.Parameters.AddWithValue("$t", type);
        cmd.Parameters.AddWithValue("$q", qty);
        cmd.Parameters.AddWithValue("$d", Db.TodayIso());
        cmd.Parameters.AddWithValue("$r", reason);
        cmd.Parameters.AddWithValue("$ca", Db.TodayIso());
        cmd.ExecuteNonQuery();
    }
    tx.Commit();
    return Results.Json(new { ok = true, qty = type == "in" ? cur + qty : cur - qty });
});

app.MapPost("/api/inventory/items", async (HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    var id = Str(b, "id");
    if (string.IsNullOrWhiteSpace(id)) id = "item" + DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString("x");
    using var c = Db.Open();
    using var cmd = c.CreateCommand();
    cmd.CommandText = @"INSERT INTO inventory_items(id,ar,en,category,icon,cls,qty,min_qty,unit_ar,unit_en,expiry,proc_key,usage_note)
                        VALUES($i,$a,$e,$c,$ic,'aq',$q,$m,$ua,$ue,$ex,$pr,$us)";
    cmd.Parameters.AddWithValue("$i", id);
    cmd.Parameters.AddWithValue("$a", Str(b, "ar") ?? id);
    cmd.Parameters.AddWithValue("$e", Str(b, "en") ?? Str(b, "ar") ?? id);
    cmd.Parameters.AddWithValue("$c", Str(b, "category") ?? "cons");
    cmd.Parameters.AddWithValue("$ic", Str(b, "icon") ?? "box");
    cmd.Parameters.AddWithValue("$q", Num(b, "qty") ?? 0);
    cmd.Parameters.AddWithValue("$m", Num(b, "min") ?? 0);
    cmd.Parameters.AddWithValue("$ua", Str(b, "unitAr") ?? "وحدة");
    cmd.Parameters.AddWithValue("$ue", Str(b, "unitEn") ?? "unit");
    cmd.Parameters.AddWithValue("$ex", Str(b, "expiry") ?? "—");
    cmd.Parameters.AddWithValue("$pr", (object)Str(b, "proc") ?? DBNull.Value);
    cmd.Parameters.AddWithValue("$us", Str(b, "use") ?? "");
    cmd.ExecuteNonQuery();
    return Results.Json(new { ok = true, id });
});

app.MapPost("/api/expenses", async (HttpContext ctx) =>
{
    var b = await JsonSerializer.DeserializeAsync<JsonElement>(ctx.Request.Body);
    using var c = Db.Open();
    using var cmd = c.CreateCommand();
    cmd.CommandText = "INSERT INTO expenses(spent_at,category,description,amount,created_at) VALUES($d,$c,$ds,$a,$ca)";
    cmd.Parameters.AddWithValue("$d", Str(b, "date") ?? Db.TodayIso());
    cmd.Parameters.AddWithValue("$c", Str(b, "category") ?? "مصاريف");
    cmd.Parameters.AddWithValue("$ds", Str(b, "description") ?? "");
    cmd.Parameters.AddWithValue("$a", Num(b, "amount") ?? 0);
    cmd.Parameters.AddWithValue("$ca", Db.TodayIso());
    cmd.ExecuteNonQuery();
    return Results.Json(new { ok = true });
});

app.Run();

static bool PhoneOk(string raw)
{
    if (string.IsNullOrWhiteSpace(raw)) return false;
    var digits = new string(raw.Where(char.IsDigit).ToArray());
    if (digits.StartsWith("20")) digits = digits.Substring(2);
    if (digits.StartsWith("0")) digits = digits.Substring(1);
    return System.Text.RegularExpressions.Regex.IsMatch(digits, "^1[0125][0-9]{8}$");
}

static string Str(JsonElement e, string name) =>
    e.ValueKind == JsonValueKind.Object && e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;
static double? Num(JsonElement e, string name) =>
    e.ValueKind == JsonValueKind.Object && e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetDouble() : (double?)null;
