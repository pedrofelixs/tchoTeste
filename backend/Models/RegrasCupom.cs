using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TCHO.Models;

[Table("RegrasCupom")]
public class RegrasCupom
{
    [Key] public int Id { get; set; }

    [Required] public int EmpresaId { get; set; }
    [ForeignKey(nameof(EmpresaId))] public Empresa Empresa { get; set; } = null!;

    public int? AcaoSocialId { get; set; }
    [ForeignKey(nameof(AcaoSocialId))] public AcaoSocial? AcaoSocial { get; set; }

    [Required] public string Beneficio { get; set; } = string.Empty;

    /// <summary>Dias que o cupom fica válido após ser emitido (check-in).</summary>
    public int ValidadeDias { get; set; } = 30;

    /// <summary>0 = ilimitado. Conta total de cupons emitidos para esta regra.</summary>
    public int LimiteEmissao { get; set; } = 0;

    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public ICollection<Cupom> Cupons { get; set; } = [];
}
