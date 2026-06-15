using System.ComponentModel.DataAnnotations;

namespace TCHO.Models;

public class EmpresaRequest
{
    [Required] public string RazaoSocial { get; set; } = string.Empty;
    [Required] public string NomeFantasia { get; set; } = string.Empty;
    [Required] public string CNPJ { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    [Required] public string Telefone { get; set; } = string.Empty;
    [Required] public string Segmento { get; set; } = string.Empty;
    [Required] public string Setor { get; set; } = string.Empty;
    [Required] public string Cidade { get; set; } = string.Empty;
    [Required] public string Estado { get; set; } = string.Empty;
    [Required] public string CEP { get; set; } = string.Empty;
}
