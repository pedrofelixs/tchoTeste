using TCHO.Helpers;
using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Services;

public class AcaoSocialService(
    IAcaoSocialRepository repository,
    IInscricaoAcaoSocialRepository inscricaoRepository,
    IVoluntarioRepository voluntarioRepository,
    IInscricaoVoluntarioRepository inscricaoVoluntarioRepository,
    IEmailService emailService,
    ICupomService cupomService,
    IRegrasCupomRepository regrasCupomRepository,
    IConfiguration configuration,
    ILogger<AcaoSocialService> logger) : IAcaoSocialService
{
    private string FrontendUrl => configuration["AppSettings:FrontendUrl"] ?? "http://localhost:5173";
    public async Task<IEnumerable<AcaoSocial>> GetAllAsync()
    {
        var acoes       = (await repository.GetAllAsync()).ToList();
        var anonimos    = await inscricaoVoluntarioRepository.GetCountsByAcaoSocialAsync();
        var logados     = await inscricaoRepository.GetActiveCountsByAcaoSocialAsync();
        var patrocinadas = await regrasCupomRepository.GetAcaoSocialIdsPatrocinadasAsync();
        foreach (var acao in acoes)
        {
            acao.NumeroInscritos = anonimos.GetValueOrDefault(acao.Id, 0) + logados.GetValueOrDefault(acao.Id, 0);
            acao.IsPatrocinada   = patrocinadas.Contains(acao.Id);
        }
        return acoes;
    }

    public async Task<AcaoSocial> GetByIdAsync(int id)
    {
        var acao = await repository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Ação social não encontrada.");
        acao.NumeroInscritos = await inscricaoVoluntarioRepository.CountByAcaoSocialIdAsync(id)
                            + await inscricaoRepository.CountActiveByAcaoSocialIdAsync(id);
        return acao;
    }

    public async Task<AcaoSocial> CreateAsync(AcaoSocialRequest request)
    {
        ValidateDates(request);

        var acao = new AcaoSocial
        {
            Titulo = request.Titulo,
            Descricao = request.Descricao,
            Local = request.Local,
            Vagas = request.Vagas,
            PontosRecompensa = request.PontosRecompensa,
            DataInicio = ToUtc(request.DataInicio),
            DataFim = ToUtc(request.DataFim),
            HorarioInicio = request.HorarioInicio,
            HorarioFim = request.HorarioFim,
            Status = request.Status,
            OngId = request.OngId,
            CriadoEm = DateTime.UtcNow
        };

        await repository.AddAsync(acao);
        return acao;
    }

    public async Task<AcaoSocial> UpdateAsync(int id, AcaoSocialRequest request)
    {
        ValidateDates(request);

        var acao = await GetByIdAsync(id);

        acao.Titulo = request.Titulo;
        acao.Descricao = request.Descricao;
        acao.Local = request.Local;
        acao.Vagas = request.Vagas;
        acao.PontosRecompensa = request.PontosRecompensa;
        acao.DataInicio = ToUtc(request.DataInicio);
        acao.DataFim = ToUtc(request.DataFim);
        acao.HorarioInicio = request.HorarioInicio;
        acao.HorarioFim = request.HorarioFim;
        acao.Status = request.Status;
        acao.OngId = request.OngId ?? acao.OngId;

        await repository.UpdateAsync(acao);
        return acao;
    }

    public async Task DeleteAsync(int id)
    {
        var acao = await GetByIdAsync(id);
        await repository.DeleteAsync(acao);
    }

    public async Task<InscricaoAcaoSocial> InscreverVoluntarioAsync(int acaoSocialId, int voluntarioId)
    {
        var acao = await GetByIdAsync(acaoSocialId);
        
        var voluntario = await voluntarioRepository.GetByIdAsync(voluntarioId)
                         ?? throw new InvalidOperationException("Voluntário não encontrado.");

        var inscricao = new InscricaoAcaoSocial
        {
            AcaoSocialId = acao.Id,
            VoluntarioId = voluntario.Id,
            Status = "pendente",
            InscritoEm = DateTime.UtcNow
        };

        var saved = await inscricaoRepository.AddAsync(inscricao);

        await emailService.SendInscricaoConfirmacaoAsync(
            voluntario.Email, voluntario.Nome, acao);

        return saved;
    }

    public async Task<InscricaoVoluntario> InscreverAnonimoAsync(int acaoSocialId, string nome, string sobrenome, string email)
    {
        var acao = await GetByIdAsync(acaoSocialId);

        var totalInscritos = await inscricaoVoluntarioRepository.CountByAcaoSocialIdAsync(acaoSocialId)
                           + await inscricaoRepository.CountActiveByAcaoSocialIdAsync(acaoSocialId);
        if (acao.Vagas > 0 && totalInscritos >= acao.Vagas)
            throw new InvalidOperationException("Todas as vagas já foram preenchidas para esta ação social.");

        var inscricao = new InscricaoVoluntario
        {
            AcaoSocialId = acao.Id,
            Nome = nome,
            Sobrenome = sobrenome,
            Email = email,
            DataInscricao = DateTime.UtcNow
        };

        await inscricaoVoluntarioRepository.AddAsync(inscricao);

        await emailService.SendInscricaoConfirmacaoAsync(email, $"{nome} {sobrenome}", acao);

        return inscricao;
    }

    public async Task<IEnumerable<InscricaoListItemDto>> GetInscricoesAsync(int acaoSocialId)
    {
        await GetByIdAsync(acaoSocialId); // valida que a ação existe

        var logados = (await inscricaoRepository.GetByAcaoSocialIdAsync(acaoSocialId))
            .Select(i => new InscricaoListItemDto(
                i.Id,
                "logado",
                i.VoluntarioId,
                i.Voluntario.Nome,
                i.Voluntario.Email,
                i.Status,
                i.InscritoEm,
                i.CheckInEm));

        var anonimos = (await inscricaoVoluntarioRepository.GetByAcaoSocialIdAsync(acaoSocialId))
            .Select(i => new InscricaoListItemDto(
                i.Id,
                "anonimo",
                null,
                $"{i.Nome} {i.Sobrenome}",
                i.Email,
                i.Status,
                i.DataInscricao,
                i.CheckInEm));

        return logados.Concat(anonimos).OrderBy(i => i.InscritoEm);
    }

    public async Task<InscricaoListItemDto> AtualizarStatusInscricaoAsync(int inscricaoId, string status, string tipo)
    {
        var validos = new[] { "pendente", "confirmada", "em-fila", "presente", "ausente", "cancelada" };
        if (!validos.Contains(status))
            throw new InvalidOperationException($"Status inválido: {status}.");

        if (tipo == "logado")
        {
            var inscricao = await inscricaoRepository.GetByIdAsync(inscricaoId)
                ?? throw new KeyNotFoundException("Inscrição não encontrada.");

            inscricao.Status = status;
            if (status == "presente") inscricao.CheckInEm = DateTime.UtcNow;

            await inscricaoRepository.UpdateAsync(inscricao);

            if (status == "presente")
            {
                try
                {
                    logger.LogInformation("[CUPOM] Iniciando emissão — voluntarioId={VolId} acaoSocialId={AcaoId}",
                        inscricao.VoluntarioId, inscricao.AcaoSocialId);
                    var cupom = await cupomService.EmitirParaVoluntarioAsync(inscricao.VoluntarioId, inscricao.AcaoSocialId);
                    if (cupom is null)
                    {
                        logger.LogWarning("[CUPOM] Sem regra/limite — enviando e-mail de presença confirmada — voluntarioId={VolId}", inscricao.VoluntarioId);
                        await emailService.SendPresencaConfirmadaAsync(
                            inscricao.Voluntario.Email, inscricao.Voluntario.Nome, inscricao.AcaoSocial);
                    }
                    else
                        logger.LogInformation("[CUPOM] Emitido com sucesso — token={Token}", cupom.Token);
                }
                catch (Exception ex)
                {
                    logger.LogError(ex, "[CUPOM] Falha ao emitir cupom — voluntarioId={VolId} acaoSocialId={AcaoId}",
                        inscricao.VoluntarioId, inscricao.AcaoSocialId);
                    // Não propagar: status já foi salvo com sucesso
                }
            }

            return new InscricaoListItemDto(
                inscricao.Id, "logado", inscricao.VoluntarioId,
                inscricao.Voluntario.Nome, inscricao.Voluntario.Email,
                inscricao.Status, inscricao.InscritoEm, inscricao.CheckInEm);
        }
        else if (tipo == "anonimo")
        {
            var inscricao = await inscricaoVoluntarioRepository.GetByIdAsync(inscricaoId)
                ?? throw new KeyNotFoundException("Inscrição anônima não encontrada.");

            inscricao.Status = status;
            if (status == "presente") inscricao.CheckInEm = DateTime.UtcNow;

            await inscricaoVoluntarioRepository.UpdateAsync(inscricao);

            if (status == "presente")
            {
                try
                {
                    var nomeCompleto = $"{inscricao.Nome} {inscricao.Sobrenome}".Trim();
                    var regra = await regrasCupomRepository.GetByAcaoSocialIdAsync(inscricao.AcaoSocialId);

                    if (regra is not null)
                    {
                        var agora    = DateTime.UtcNow;
                        var validade = agora.AddDays(regra.ValidadeDias);
                        var payload  = System.Text.Json.JsonSerializer.Serialize(new
                        {
                            beneficio  = regra.Beneficio,
                            empresa    = regra.Empresa?.NomeFantasia ?? regra.Empresa?.RazaoSocial ?? "Empresa Parceira",
                            acaoSocial = regra.AcaoSocial?.Titulo ?? "Ação Social",
                            validadeEm = validade.ToString("dd/MM/yyyy"),
                            emitidoEm  = agora.ToString("dd/MM/yyyy"),
                        });
                        var b64      = Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(payload));
                        var cupomUrl = $"{FrontendUrl}/cupom/anon/{Uri.EscapeDataString(b64)}";
                        var qrCode   = Helpers.QrCodeHelper.GerarBase64(cupomUrl);
                        var tempCupom = new Cupom
                        {
                            Token       = b64,
                            QRCode      = qrCode,
                            EmitidoEm   = agora,
                            ValidadeEm  = validade,
                            RegrasCupom = regra,
                        };
                        await emailService.SendCupomAsync(inscricao.Email, nomeCompleto, tempCupom, cupomUrl);
                        logger.LogInformation("[CUPOM-ANON] Email enviado para {Email}", inscricao.Email);
                    }
                    else
                    {
                        var acao = await repository.GetByIdAsync(inscricao.AcaoSocialId);
                        if (acao is not null)
                            await emailService.SendPresencaConfirmadaAsync(inscricao.Email, nomeCompleto, acao);
                    }
                }
                catch (Exception ex)
                {
                    logger.LogError(ex, "[CUPOM-ANON] Falha ao enviar email — inscricaoId={Id}", inscricaoId);
                }
            }

            return new InscricaoListItemDto(
                inscricao.Id, "anonimo", null,
                $"{inscricao.Nome} {inscricao.Sobrenome}", inscricao.Email,
                inscricao.Status, inscricao.DataInscricao, inscricao.CheckInEm);
        }
        else
        {
            throw new InvalidOperationException($"Tipo de inscrição inválido: {tipo}.");
        }
    }

    public async Task ConfirmarPresencaAsync(int acaoSocialId, int inscricaoId)
    {
        var inscricao = await inscricaoRepository.GetByIdAsync(inscricaoId)
            ?? throw new KeyNotFoundException("Inscrição não encontrada.");

        if (inscricao.AcaoSocialId != acaoSocialId)
            throw new InvalidOperationException("Inscrição não pertence a esta ação social.");

        inscricao.Status = "presente";
        inscricao.CheckInEm = DateTime.UtcNow;
        await inscricaoRepository.UpdateAsync(inscricao);

        var pontos = inscricao.AcaoSocial?.PontosRecompensa ?? 0;
        if (pontos > 0)
        {
            var vol = await voluntarioRepository.GetByIdAsync(inscricao.VoluntarioId);
            if (vol is not null)
            {
                vol.SaldoPontos += pontos;
                await voluntarioRepository.UpdateAsync(vol);
            }
        }

        try
        {
            logger.LogInformation("[CUPOM] Confirmando presença — voluntarioId={VolId} acaoSocialId={AcaoId}",
                inscricao.VoluntarioId, acaoSocialId);
            var cupom = await cupomService.EmitirParaVoluntarioAsync(inscricao.VoluntarioId, acaoSocialId);
            if (cupom is null)
            {
                logger.LogWarning("[CUPOM] Sem regra/limite — enviando e-mail de presença confirmada — voluntarioId={VolId}", inscricao.VoluntarioId);
                await emailService.SendPresencaConfirmadaAsync(
                    inscricao.Voluntario.Email, inscricao.Voluntario.Nome, inscricao.AcaoSocial);
            }
            else
                logger.LogInformation("[CUPOM] Emitido — token={Token}", cupom.Token);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "[CUPOM] Falha ao emitir/enviar email presença — voluntarioId={VolId}", inscricao.VoluntarioId);
        }
    }

    public async Task RemoverInscricaoAsync(int inscricaoId, string tipo)
    {
        if (tipo == "logado")
        {
            var inscricao = await inscricaoRepository.GetByIdAsync(inscricaoId)
                ?? throw new KeyNotFoundException("Inscrição não encontrada.");
            await inscricaoRepository.DeleteAsync(inscricao);
        }
        else if (tipo == "anonimo")
        {
            var inscricao = await inscricaoVoluntarioRepository.GetByIdAsync(inscricaoId)
                ?? throw new KeyNotFoundException("Inscrição não encontrada.");
            await inscricaoVoluntarioRepository.DeleteAsync(inscricao);
        }
        else
        {
            throw new InvalidOperationException($"Tipo inválido: {tipo}.");
        }
    }

    public async Task<IEnumerable<(int AcaoSocialId, int InscricaoId, string Status)>> GetMinhasInscricoesAsync(int voluntarioId)
    {
        var inscricoes = await inscricaoRepository.GetByVoluntarioIdAsync(voluntarioId);
        return inscricoes.Select(i => (i.AcaoSocialId, i.Id, i.Status));
    }

    public async Task DesincreverVoluntarioAsync(int acaoSocialId, int voluntarioId)
    {
        var inscricao = await inscricaoRepository.GetByAcaoSocialAndVoluntarioAsync(acaoSocialId, voluntarioId)
            ?? throw new InvalidOperationException("Você não está inscrito nesta ação social.");
        await inscricaoRepository.DeleteAsync(inscricao);
    }

    private static void ValidateDates(AcaoSocialRequest request)
    {
        if (request.DataFim < request.DataInicio)
            throw new InvalidOperationException("A data de término não pode ser anterior à data de início.");
    }

    private static DateTime ToUtc(DateTime value) => value.Kind switch
    {
        DateTimeKind.Utc         => value,
        DateTimeKind.Local       => value.ToUniversalTime(),
        _                        => DateTime.SpecifyKind(value, DateTimeKind.Utc)
    };
}
