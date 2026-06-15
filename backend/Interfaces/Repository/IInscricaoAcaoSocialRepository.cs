using TCHO.Models;

namespace TCHO.Interfaces.Repository;

public interface IInscricaoAcaoSocialRepository
{
    Task<InscricaoAcaoSocial> AddAsync(InscricaoAcaoSocial inscricao);
    Task<IEnumerable<InscricaoAcaoSocial>> GetByAcaoSocialIdAsync(int acaoSocialId);
    Task<InscricaoAcaoSocial?> GetByIdAsync(int id);
    Task UpdateAsync(InscricaoAcaoSocial inscricao);
    Task DeleteAsync(InscricaoAcaoSocial inscricao);
    Task<int> CountActiveByAcaoSocialIdAsync(int acaoSocialId);
    Task<Dictionary<int, int>> GetActiveCountsByAcaoSocialAsync();
    Task<IEnumerable<InscricaoAcaoSocial>> GetByVoluntarioIdAsync(int voluntarioId);
    Task<InscricaoAcaoSocial?> GetByAcaoSocialAndVoluntarioAsync(int acaoSocialId, int voluntarioId);
}
