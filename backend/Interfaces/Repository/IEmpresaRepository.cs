using TCHO.Models;

namespace TCHO.Interfaces.Repository;

public interface IEmpresaRepository
{
    Task<IEnumerable<Empresa>> GetAllAsync();
    Task<Empresa?> GetByIdAsync(int id);
    Task<Empresa?> GetByEmailAsync(string email);
    Task AddAsync(Empresa empresa);
    Task UpdateAsync(Empresa empresa);
    Task DeleteAsync(Empresa empresa);
}
