using System.ComponentModel.DataAnnotations;

namespace TCHO.Models;

public class AcaoSocialRequest
{
    [Required] public string Titulo { get; set; } = string.Empty;
    [Required] public string Descricao { get; set; } = string.Empty;
    [Required] public string Local { get; set; } = string.Empty;
    [Range(0, int.MaxValue)] public int Vagas { get; set; }
    [Range(0, int.MaxValue)] public int PontosRecompensa { get; set; } = 0;
    [Required] public DateTime DataInicio { get; set; }
    [Required] public DateTime DataFim { get; set; }
    public TimeOnly? HorarioInicio { get; set; }
    public TimeOnly? HorarioFim { get; set; }
    [Required] public string Status { get; set; } = "em-breve";
    public int? OngId { get; set; }
}
