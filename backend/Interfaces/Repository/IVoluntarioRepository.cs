using TCHO.Models;

namespace TCHO.Interfaces.Repository;

public interface IVoluntarioRepository
{
    Task<IEnumerable<Voluntario>> GetAllAsync();
    Task<Voluntario?> GetByIdAsync(int id);
    Task<Voluntario?> GetByEmailAsync(string email);
    Task AddAsync(Voluntario voluntario);
    Task UpdateAsync(Voluntario voluntario);
    Task DeleteAsync(Voluntario voluntario);
}
