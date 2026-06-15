using TCHO.Models;

namespace TCHO.Interfaces.Services;

public interface IAcaoSocialService
{
    Task<IEnumerable<AcaoSocial>> GetAllAsync();
    Task<AcaoSocial> GetByIdAsync(int id);
    Task<AcaoSocial> CreateAsync(AcaoSocialRequest request);
    Task<AcaoSocial> UpdateAsync(int id, AcaoSocialRequest request);
    Task DeleteAsync(int id);
    Task<InscricaoAcaoSocial> InscreverVoluntarioAsync(int acaoSocialId, int voluntarioId);
    Task<InscricaoVoluntario> InscreverAnonimoAsync(int acaoSocialId, string nome, string sobrenome, string email);
    Task<IEnumerable<InscricaoListItemDto>> GetInscricoesAsync(int acaoSocialId);
    Task<InscricaoListItemDto> AtualizarStatusInscricaoAsync(int inscricaoId, string status, string tipo);
    Task ConfirmarPresencaAsync(int acaoSocialId, int inscricaoId);
    Task RemoverInscricaoAsync(int inscricaoId, string tipo);
    Task<IEnumerable<(int AcaoSocialId, int InscricaoId, string Status)>> GetMinhasInscricoesAsync(int voluntarioId);
    Task DesincreverVoluntarioAsync(int acaoSocialId, int voluntarioId);
}
