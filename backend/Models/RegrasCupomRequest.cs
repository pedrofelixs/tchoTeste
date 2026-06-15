using System.ComponentModel.DataAnnotations;

namespace TCHO.Models;

public class RegrasCupomRequest
{
    [Required] public int AcaoSocialId { get; set; }
    [Required] public string Beneficio { get; set; } = string.Empty;
    public int ValidadeDias { get; set; } = 30;
    public int LimiteEmissao { get; set; } = 0;
}
