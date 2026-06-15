using TCHO.Helpers;
using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Services;

public class CupomService(
    ICupomRepository cupomRepository,
    IRegrasCupomRepository regrasCupomRepository,
    IVoluntarioRepository voluntarioRepository,
    IEmailService emailService,
    IConfiguration configuration,
    ILogger<CupomService> logger) : ICupomService
{
    private string FrontendUrl => configuration["AppSettings:FrontendUrl"] ?? "http://localhost:5173";
    public async Task<Cupom?> EmitirParaVoluntarioAsync(int voluntarioId, int acaoSocialId)
    {
        var regra = await regrasCupomRepository.GetByAcaoSocialIdAsync(acaoSocialId);
        if (regra is null)
        {
            logger.LogInformation("[CUPOM] Nenhuma regra encontrada para acaoSocialId={AcaoId}", acaoSocialId);
            return null;
        }

        logger.LogInformation("[CUPOM] Regra encontrada id={RegraId} empresa={EmpresaId} validadeDias={Dias}",
            regra.Id, regra.EmpresaId, regra.ValidadeDias);

        var jaEmitido = await cupomRepository.ExistsForVoluntarioAndRegraAsync(voluntarioId, regra.Id);
        if (jaEmitido)
        {
            logger.LogInformation("[CUPOM] Já emitido para voluntarioId={VolId} regraId={RegraId}", voluntarioId, regra.Id);
            return null;
        }

        if (regra.LimiteEmissao > 0)
        {
            var emitidos = await cupomRepository.CountByRegraAsync(regra.Id);
            if (emitidos >= regra.LimiteEmissao)
            {
                logger.LogInformation("[CUPOM] Limite de emissão atingido regraId={RegraId} emitidos={N}", regra.Id, emitidos);
                return null;
            }
        }

        var voluntario = await voluntarioRepository.GetByIdAsync(voluntarioId)
            ?? throw new KeyNotFoundException("Voluntário não encontrado.");

        var agora        = DateTime.UtcNow;
        var token        = Guid.NewGuid().ToString("N").ToUpperInvariant();
        var cupomUrl     = $"{FrontendUrl}/cupom/{token}";
        var qrCodeBase64 = QrCodeHelper.GerarBase64(cupomUrl);

        var cupom = new Cupom
        {
            RegraCupomId = regra.Id,
            VoluntarioId = voluntarioId,
            Token        = token,
            QRCode       = qrCodeBase64,
            EmitidoEm    = agora,
            ValidadeEm   = agora.AddDays(regra.ValidadeDias),
        };

        await cupomRepository.AddAsync(cupom);
        logger.LogInformation("[CUPOM] Salvo no DB — id={Id} token={Token}", cupom.Id, cupom.Token);

        cupom.RegrasCupom = regra;
        cupom.Voluntario  = voluntario;

        await emailService.SendCupomAsync(voluntario.Email, voluntario.Nome, cupom);

        return cupom;
    }

    public async Task<IEnumerable<Cupom>> GetByVoluntarioAsync(int voluntarioId) =>
        await cupomRepository.GetByVoluntarioIdAsync(voluntarioId);

    public async Task<object?> GetPublicoAsync(string token)
    {
        var cupom = await cupomRepository.GetByTokenAsync(token);
        if (cupom is null) return null;

        return new
        {
            beneficio    = cupom.RegrasCupom.Beneficio,
            empresa      = cupom.RegrasCupom.Empresa?.NomeFantasia ?? cupom.RegrasCupom.Empresa?.RazaoSocial ?? "Empresa Parceira",
            acaoSocial   = cupom.RegrasCupom.AcaoSocial?.Titulo ?? "Ação Social",
            validadeEm   = cupom.ValidadeEm.ToString("dd/MM/yyyy"),
            resgatado    = cupom.Resgatado,
            emitidoEm    = cupom.EmitidoEm.ToString("dd/MM/yyyy"),
        };
    }

    public async Task<Cupom> ResgatarAsync(string token)
    {
        var cupom = await cupomRepository.GetByTokenAsync(token)
            ?? throw new KeyNotFoundException("Cupom não encontrado.");

        if (cupom.Resgatado)
            throw new InvalidOperationException("Este cupom já foi resgatado.");

        if (cupom.ValidadeEm < DateTime.UtcNow)
            throw new InvalidOperationException("Este cupom está expirado.");

        cupom.Resgatado   = true;
        cupom.ResgatadoEm = DateTime.UtcNow;
        await cupomRepository.UpdateAsync(cupom);
        return cupom;
    }

}
