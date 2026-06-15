using TCHO.Models;

namespace TCHO.Interfaces.Repository;

public interface IOngRepository
{
    Task<IEnumerable<Ong>> GetAllAsync();
    Task<Ong?> GetByIdAsync(int id);
    Task<Ong?> GetByEmailAsync(string email);
    Task AddAsync(Ong ong);
    Task UpdateAsync(Ong ong);
    Task DeleteAsync(Ong ong);
}
