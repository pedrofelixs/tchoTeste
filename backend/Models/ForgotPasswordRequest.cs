using System.ComponentModel.DataAnnotations;

namespace TCHO.Models;

public class ForgotPasswordRequest
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;
}
