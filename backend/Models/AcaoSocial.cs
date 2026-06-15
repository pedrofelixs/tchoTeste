using System.ComponentModel.DataAnnotations.Schema;

namespace TCHO.Models;

public class AcaoSocial
{
    public int Id { get; set; }
    public int? OngId { get; set; }
    public Ong? Ong { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string Descricao { get; set; } = string.Empty;
    public string Local { get; set; } = string.Empty;
    public int Vagas { get; set; }
    public int PontosRecompensa { get; set; } = 0;
    public DateTime DataInicio { get; set; }
    public DateTime DataFim { get; set; }
    public TimeOnly? HorarioInicio { get; set; }
    public TimeOnly? HorarioFim { get; set; }
    public string Status { get; set; } = "em-breve";
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
    
    [NotMapped]
    public int NumeroInscritos { get; set; } = 0;

    [NotMapped]
    public bool IsPatrocinada { get; set; } = false;
}
