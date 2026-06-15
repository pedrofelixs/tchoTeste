using TCHO.Models;

namespace TCHO.Interfaces.Services;

public interface IVoluntarioService
{
    Task<IEnumerable<Voluntario>> GetAllAsync();
    Task<Voluntario> GetByIdAsync(int id);
    Task<Voluntario> CreateAsync(VoluntarioRequest request);
    Task<Voluntario> UpdateAsync(int id, VoluntarioRequest request);
    Task DeleteAsync(int id);
}
