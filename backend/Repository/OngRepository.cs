using Microsoft.EntityFrameworkCore;
using TCHO.Data;
using TCHO.Interfaces.Repository;
using TCHO.Models;

namespace TCHO.Repository;

public class OngRepository(AppDbContext context) : IOngRepository
{
    public async Task<IEnumerable<Ong>> GetAllAsync() =>
        await context.Ongs.ToListAsync();

    public async Task<Ong?> GetByIdAsync(int id) =>
        await context.Ongs.FindAsync(id);

    public async Task<Ong?> GetByEmailAsync(string email) =>
        await context.Ongs.FirstOrDefaultAsync(o => o.Email == email);

    public async Task AddAsync(Ong ong)
    {
        context.Ongs.Add(ong);
        await context.SaveChangesAsync();
    }

    public async Task UpdateAsync(Ong ong)
    {
        context.Ongs.Update(ong);
        await context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Ong ong)
    {
        context.Ongs.Remove(ong);
        await context.SaveChangesAsync();
    }
}
