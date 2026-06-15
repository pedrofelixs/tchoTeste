using TCHO.Models;

namespace TCHO.Interfaces.Services;

public interface IOngService
{
    Task<IEnumerable<Ong>> GetAllAsync();
    Task<Ong> GetByIdAsync(int id);
    Task<Ong> CreateAsync(OngRequest request);
    Task<Ong> UpdateAsync(int id, OngRequest request);
    Task DeleteAsync(int id);
}
