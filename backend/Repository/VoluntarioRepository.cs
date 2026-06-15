using Microsoft.EntityFrameworkCore;
using TCHO.Data;
using TCHO.Interfaces.Repository;
using TCHO.Models;

namespace TCHO.Repository;

public class VoluntarioRepository(AppDbContext context) : IVoluntarioRepository
{
    public async Task<IEnumerable<Voluntario>> GetAllAsync() =>
        await context.Voluntarios.ToListAsync();

    public async Task<Voluntario?> GetByIdAsync(int id) =>
        await context.Voluntarios.FindAsync(id);

    public async Task<Voluntario?> GetByEmailAsync(string email) =>
        await context.Voluntarios.FirstOrDefaultAsync(v => v.Email == email);

    public async Task AddAsync(Voluntario voluntario)
    {
        context.Voluntarios.Add(voluntario);
        await context.SaveChangesAsync();
    }

    public async Task UpdateAsync(Voluntario voluntario)
    {
        context.Voluntarios.Update(voluntario);
        await context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Voluntario voluntario)
    {
        context.Voluntarios.Remove(voluntario);
        await context.SaveChangesAsync();
    }
}
