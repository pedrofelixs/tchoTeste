using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TCHO.Models;

public class Cupom
{
    [Key] public int Id { get; set; }

    [Required] public int RegraCupomId { get; set; }
    [ForeignKey(nameof(RegraCupomId))] public RegrasCupom RegrasCupom { get; set; } = null!;

    [Required] public int VoluntarioId { get; set; }
    [ForeignKey(nameof(VoluntarioId))] public Voluntario Voluntario { get; set; } = null!;

    [Required] public string Token { get; set; } = string.Empty;

    public string? QRCode { get; set; }

    /// <summary>Data de expiração individual: EmitidoEm + ValidadeDias da regra.</summary>
    public DateTime ValidadeEm { get; set; }

    public bool Resgatado { get; set; } = false;
    public DateTime? ResgatadoEm { get; set; }

    public DateTime EmitidoEm { get; set; } = DateTime.UtcNow;
}
