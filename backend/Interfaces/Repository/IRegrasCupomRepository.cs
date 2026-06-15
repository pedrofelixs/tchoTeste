using TCHO.Models;

namespace TCHO.Interfaces.Repository;

public interface IRegrasCupomRepository
{
    Task<RegrasCupom> AddAsync(RegrasCupom regra);
    Task<IEnumerable<RegrasCupom>> GetAllAsync();
    Task<IEnumerable<RegrasCupom>> GetByEmpresaIdAsync(int empresaId);
    Task<RegrasCupom?> GetByIdAsync(int id);
    Task<RegrasCupom?> GetByEmpresaAndAcaoAsync(int empresaId, int acaoSocialId);
    Task<RegrasCupom?> GetByAcaoSocialIdAsync(int acaoSocialId);
    Task<bool> ExistsForAcaoSocialAsync(int acaoSocialId);
    Task<HashSet<int>> GetAcaoSocialIdsPatrocinadasAsync();
    Task UpdateAsync(RegrasCupom regra);
    Task DeleteAsync(RegrasCupom regra);
}
