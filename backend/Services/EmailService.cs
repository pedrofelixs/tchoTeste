using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Services;

public class EmailService(IConfiguration configuration, ILogger<EmailService> logger) : IEmailService
{
    public async Task SendPasswordResetAsync(string toEmail, string userName, string resetCode)
    {
        var templatePath = Path.Combine(AppContext.BaseDirectory, "Templates", "PasswordResetEmail.html");
        var html = (await File.ReadAllTextAsync(templatePath))
            .Replace("{{UserName}}", userName)
            .Replace("{{UserEmail}}", toEmail)
            .Replace("{{ResetCode}}", resetCode);

        await SendAsync(toEmail, userName, "Recuperação de Senha — TCHO", html);
        logger.LogInformation("[EMAIL] PasswordReset enviado para {Email}", toEmail);
    }

    public async Task SendInscricaoConfirmacaoAsync(string toEmail, string nomeCompleto, AcaoSocial acao)
    {
        var templatePath = Path.Combine(AppContext.BaseDirectory, "Templates", "InscricaoConfirmacaoEmail.html");
        var dataFormatada = acao.DataInicio.ToString("dd/MM/yyyy 'às' HH:mm");

        var html = (await File.ReadAllTextAsync(templatePath))
            .Replace("{{NomeCompleto}}", nomeCompleto)
            .Replace("{{TituloAcao}}", acao.Titulo)
            .Replace("{{LocalAcao}}", acao.Local)
            .Replace("{{DataAcao}}", dataFormatada)
            .Replace("{{EmailVoluntario}}", toEmail);

        await SendAsync(toEmail, nomeCompleto, "Inscrição Confirmada — TCHO", html);
        logger.LogInformation("[EMAIL] Confirmação de inscrição enviada para {Email} | Ação {AcaoId}", toEmail, acao.Id);
    }

    public async Task SendPresencaConfirmadaAsync(string toEmail, string nomeCompleto, AcaoSocial acao)
    {
        var templatePath = Path.Combine(AppContext.BaseDirectory, "Templates", "PresencaConfirmadaEmail.html");
        var dataFormatada = acao.DataInicio.ToString("dd/MM/yyyy 'às' HH:mm");

        var html = (await File.ReadAllTextAsync(templatePath))
            .Replace("{{NomeCompleto}}", nomeCompleto)
            .Replace("{{TituloAcao}}", acao.Titulo)
            .Replace("{{LocalAcao}}", acao.Local)
            .Replace("{{DataAcao}}", dataFormatada)
            .Replace("{{EmailVoluntario}}", toEmail);

        await SendAsync(toEmail, nomeCompleto, "Presença Confirmada — TCHO", html);
        logger.LogInformation("[EMAIL] Confirmação de presença enviada para {Email} | Ação {AcaoId}", toEmail, acao.Id);
    }

    public async Task SendCupomAsync(string toEmail, string nomeVoluntario, Cupom cupom, string? cupomUrlOverride = null)
    {
        var templatePath = Path.Combine(AppContext.BaseDirectory, "Templates", "CupomEmail.html");
        var validade = cupom.ValidadeEm.ToString("dd/MM/yyyy");
        var empresa  = cupom.RegrasCupom.Empresa;

        var frontendUrl = configuration["AppSettings:FrontendUrl"] ?? "http://localhost:5173";
        var cupomUrl    = cupomUrlOverride ?? $"{frontendUrl}/cupom/{cupom.Token}";

        var html = (await File.ReadAllTextAsync(templatePath))
            .Replace("{{NomeVoluntario}}", nomeVoluntario)
            .Replace("{{TituloAcao}}", cupom.RegrasCupom.AcaoSocial?.Titulo ?? "Ação Social")
            .Replace("{{NomeEmpresa}}", empresa?.NomeFantasia ?? empresa?.RazaoSocial ?? "Empresa Parceira")
            .Replace("{{SegmentoEmpresa}}", empresa?.Segmento ?? string.Empty)
            .Replace("{{Beneficio}}", cupom.RegrasCupom.Beneficio)
            .Replace("{{Validade}}", validade)
            .Replace("{{Token}}", cupom.Token)
            .Replace("{{CupomUrl}}", cupomUrl);

        var smtpSettings = configuration.GetSection("Smtp");
        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(smtpSettings["SenderName"], smtpSettings["SenderEmail"]!));
        message.To.Add(new MailboxAddress(nomeVoluntario, toEmail));
        message.Subject = "Seu Cupom de Bonificação — TCHO";

        var builder = new BodyBuilder();

        if (!string.IsNullOrEmpty(cupom.QRCode))
        {
            var qrBytes = Convert.FromBase64String(cupom.QRCode);
            var img = builder.LinkedResources.Add("qrcode.png", qrBytes, new ContentType("image", "png"));
            img.ContentId = "qrcode";
            // substitui placeholder no HTML pelo cid
            html = html.Replace("{{QRCodeCid}}", "cid:qrcode");
        }
        else
        {
            html = html.Replace("{{QRCodeCid}}", "");
        }

        builder.HtmlBody = html;
        message.Body = builder.ToMessageBody();

        using var client = new SmtpClient();
        await client.ConnectAsync(smtpSettings["Host"], int.Parse(smtpSettings["Port"]!), SecureSocketOptions.StartTls);
        await client.AuthenticateAsync(smtpSettings["Username"], smtpSettings["Password"]);
        await client.SendAsync(message);
        await client.DisconnectAsync(true);

        logger.LogInformation("[EMAIL] Cupom {Token} enviado para {Email}", cupom.Token, toEmail);
    }

    private async Task SendAsync(string toEmail, string toName, string subject, string htmlBody)
    {
        var smtpSettings = configuration.GetSection("Smtp");

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(smtpSettings["SenderName"], smtpSettings["SenderEmail"]!));
        message.To.Add(new MailboxAddress(toName, toEmail));
        message.Subject = subject;
        message.Body = new BodyBuilder { HtmlBody = htmlBody }.ToMessageBody();

        using var client = new SmtpClient();
        await client.ConnectAsync(smtpSettings["Host"], int.Parse(smtpSettings["Port"]!), SecureSocketOptions.StartTls);
        await client.AuthenticateAsync(smtpSettings["Username"], smtpSettings["Password"]);
        await client.SendAsync(message);
        await client.DisconnectAsync(true);
    }
}
