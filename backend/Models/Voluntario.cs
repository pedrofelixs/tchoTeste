namespace TCHO.Models;

public class Voluntario
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string CPF { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Telefone { get; set; } = string.Empty;
    public DateOnly DataNascimento { get; set; }
    public string Habilidades { get; set; } = string.Empty;
    public string Disponibilidade { get; set; } = string.Empty;
    public string Cidade { get; set; } = string.Empty;
    public string Estado { get; set; } = string.Empty;
    public int SaldoPontos { get; set; } = 0;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
