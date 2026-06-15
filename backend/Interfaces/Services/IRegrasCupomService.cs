using TCHO.Models;

namespace TCHO.Interfaces.Services;

public interface IRegrasCupomService
{
    Task<RegrasCupom> CreateAsync(int empresaId, RegrasCupomRequest request);
    Task<IEnumerable<RegrasCupom>> GetAllAsync();
    Task<IEnumerable<RegrasCupom>> GetByEmpresaAsync(int empresaId);
    Task<RegrasCupom> GetByIdAsync(int id);
    Task<RegrasCupom> UpdateAsync(int id, int empresaId, RegrasCupomRequest request);
    Task DeleteAsync(int id, int empresaId);
}
