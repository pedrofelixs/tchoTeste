using TCHO.Models;

namespace TCHO.Interfaces.Repository;

public interface IInscricaoVoluntarioRepository
{
    Task<InscricaoVoluntario> AddAsync(InscricaoVoluntario inscricao);
    Task<int> CountByAcaoSocialIdAsync(int acaoSocialId);
    Task<Dictionary<int, int>> GetCountsByAcaoSocialAsync();
    Task<IEnumerable<InscricaoVoluntario>> GetByAcaoSocialIdAsync(int acaoSocialId);
    Task<InscricaoVoluntario?> GetByIdAsync(int id);
    Task UpdateAsync(InscricaoVoluntario inscricao);
    Task DeleteAsync(InscricaoVoluntario inscricao);
}
