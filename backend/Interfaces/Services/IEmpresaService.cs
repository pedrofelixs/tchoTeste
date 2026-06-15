using TCHO.Models;

namespace TCHO.Interfaces.Services;

public interface IEmpresaService
{
    Task<IEnumerable<Empresa>> GetAllAsync();
    Task<Empresa> GetByIdAsync(int id);
    Task<Empresa> CreateAsync(EmpresaRequest request);
    Task<Empresa> UpdateAsync(int id, EmpresaRequest request);
    Task DeleteAsync(int id);
}
