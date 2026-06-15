using Microsoft.EntityFrameworkCore;
using TCHO.Data;
using TCHO.Interfaces.Repository;
using TCHO.Models;

namespace TCHO.Repository;

public class AcaoSocialRepository(AppDbContext context) : IAcaoSocialRepository
{
    public async Task<IEnumerable<AcaoSocial>> GetAllAsync() =>
        await context.AcoesSociais
            .Include(a => a.Ong)
            .OrderByDescending(a => a.CriadoEm)
            .ToListAsync();

    public async Task<AcaoSocial?> GetByIdAsync(int id) =>
        await context.AcoesSociais
            .Include(a => a.Ong)
            .FirstOrDefaultAsync(a => a.Id == id);

    public async Task AddAsync(AcaoSocial acao)
    {
        context.AcoesSociais.Add(acao);
        await context.SaveChangesAsync();
    }

    public async Task UpdateAsync(AcaoSocial acao)
    {
        context.AcoesSociais.Update(acao);
        await context.SaveChangesAsync();
    }

    public async Task DeleteAsync(AcaoSocial acao)
    {
        context.AcoesSociais.Remove(acao);
        await context.SaveChangesAsync();
    }
}
