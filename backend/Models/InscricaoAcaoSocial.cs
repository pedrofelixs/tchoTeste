using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TCHO.Models;

[Table("Inscricoes")]
public class InscricaoAcaoSocial
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int AcaoSocialId { get; set; }

    [ForeignKey(nameof(AcaoSocialId))]
    public AcaoSocial AcaoSocial { get; set; } = null!;

    [Required]
    public int VoluntarioId { get; set; }

    [ForeignKey(nameof(VoluntarioId))]
    public Voluntario Voluntario { get; set; } = null!;

    [Required, MaxLength(20)]
    public string Status { get; set; } = "pendente";

    public DateTime InscritoEm { get; set; } = DateTime.UtcNow;

    public DateTime? CheckInEm { get; set; }
}
