using System.Security.Cryptography;
using System.Text;
using Microsoft.Data.Sqlite;

namespace NoventraDental;

public static class Security
{
    public static string RandomHex(int bytes)
    {
        var b = RandomNumberGenerator.GetBytes(bytes);
        return Convert.ToHexString(b).ToLowerInvariant();
    }

    public static string Hash(string password, string salt)
    {
        using var kdf = new Rfc2898DeriveBytes(password, Encoding.UTF8.GetBytes(salt), 100000, HashAlgorithmName.SHA256);
        return Convert.ToBase64String(kdf.GetBytes(32));
    }

    public static bool Check(string password)
    {
        using var c = Db.Open();
        using var cmd = c.CreateCommand();
        cmd.CommandText = "SELECT hash,salt FROM users WHERE username='admin'";
        using var r = cmd.ExecuteReader();
        if (!r.Read()) return false;
        var hash = r.GetString(0); var salt = r.GetString(1);
        var calc = Hash(password, salt);
        return CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(calc), Encoding.UTF8.GetBytes(hash));
    }

    public static string NewSession()
    {
        var token = RandomHex(24);
        using var c = Db.Open();
        using var cmd = c.CreateCommand();
        cmd.CommandText = "INSERT INTO sessions(token,created_at,expires_at) VALUES($t,$c,$e)";
        cmd.Parameters.AddWithValue("$t", token);
        cmd.Parameters.AddWithValue("$c", DateTime.UtcNow.ToString("o"));
        cmd.Parameters.AddWithValue("$e", DateTime.UtcNow.AddDays(14).ToString("o"));
        cmd.ExecuteNonQuery();
        return token;
    }

    public static bool ValidSession(string token)
    {
        if (string.IsNullOrEmpty(token)) return false;
        using var c = Db.Open();
        using var cmd = c.CreateCommand();
        cmd.CommandText = "SELECT expires_at FROM sessions WHERE token=$t";
        cmd.Parameters.AddWithValue("$t", token);
        var v = cmd.ExecuteScalar() as string;
        if (v == null) return false;
        return DateTime.Parse(v, null, System.Globalization.DateTimeStyles.RoundtripKind) > DateTime.UtcNow;
    }

    public static void DropSession(string token)
    {
        if (string.IsNullOrEmpty(token)) return;
        using var c = Db.Open();
        using var cmd = c.CreateCommand();
        cmd.CommandText = "DELETE FROM sessions WHERE token=$t";
        cmd.Parameters.AddWithValue("$t", token);
        cmd.ExecuteNonQuery();
    }
}
