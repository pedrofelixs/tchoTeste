using TCHO.Models;

namespace TCHO.Interfaces.Services;

public interface IEmailService
{
    Task SendPasswordResetAsync(string toEmail, string userName, string resetCode);
    Task SendInscricaoConfirmacaoAsync(string toEmail, string nomeCompleto, AcaoSocial acao);
    Task SendPresencaConfirmadaAsync(string toEmail, string nomeCompleto, AcaoSocial acao);
    Task SendCupomAsync(string toEmail, string nomeVoluntario, Cupom cupom, string? cupomUrlOverride = null);
}
