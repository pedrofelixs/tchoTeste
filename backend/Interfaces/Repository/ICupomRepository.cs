using TCHO.Models;

namespace TCHO.Interfaces.Repository;

public interface ICupomRepository
{
    Task<Cupom> AddAsync(Cupom cupom);
    Task<IEnumerable<Cupom>> GetByVoluntarioIdAsync(int voluntarioId);
    Task<Cupom?> GetByTokenAsync(string token);
    Task<Cupom?> GetByIdAsync(int id);
    Task UpdateAsync(Cupom cupom);
    Task<bool> ExistsForVoluntarioAndRegraAsync(int voluntarioId, int regraCupomId);
    Task<int> CountByRegraAsync(int regraCupomId);
}
