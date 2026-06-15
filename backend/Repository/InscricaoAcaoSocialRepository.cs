using Microsoft.EntityFrameworkCore;
using TCHO.Data;
using TCHO.Interfaces.Repository;
using TCHO.Models;

namespace TCHO.Repository;

public class InscricaoAcaoSocialRepository(AppDbContext context) : IInscricaoAcaoSocialRepository
{
    public async Task<InscricaoAcaoSocial> AddAsync(InscricaoAcaoSocial inscricao)
    {
        context.InscricoesAcoesSociais.Add(inscricao);
        await context.SaveChangesAsync();
        return inscricao;
    }

    public async Task<IEnumerable<InscricaoAcaoSocial>> GetByAcaoSocialIdAsync(int acaoSocialId) =>
        await context.InscricoesAcoesSociais
            .Include(i => i.Voluntario)
            .Where(i => i.AcaoSocialId == acaoSocialId)
            .OrderBy(i => i.InscritoEm)
            .ToListAsync();

    public async Task<InscricaoAcaoSocial?> GetByIdAsync(int id) =>
        await context.InscricoesAcoesSociais
            .Include(i => i.Voluntario)
            .Include(i => i.AcaoSocial)
            .FirstOrDefaultAsync(i => i.Id == id);

    public async Task UpdateAsync(InscricaoAcaoSocial inscricao)
    {
        context.InscricoesAcoesSociais.Update(inscricao);
        await context.SaveChangesAsync();
    }

    public async Task DeleteAsync(InscricaoAcaoSocial inscricao)
    {
        context.InscricoesAcoesSociais.Remove(inscricao);
        await context.SaveChangesAsync();
    }

    public async Task<int> CountActiveByAcaoSocialIdAsync(int acaoSocialId) =>
        await context.InscricoesAcoesSociais
            .CountAsync(i => i.AcaoSocialId == acaoSocialId && i.Status != "cancelada");

    public async Task<Dictionary<int, int>> GetActiveCountsByAcaoSocialAsync() =>
        await context.InscricoesAcoesSociais
            .Where(i => i.Status != "cancelada")
            .GroupBy(i => i.AcaoSocialId)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count);

    public async Task<IEnumerable<InscricaoAcaoSocial>> GetByVoluntarioIdAsync(int voluntarioId) =>
        await context.InscricoesAcoesSociais
            .Where(i => i.VoluntarioId == voluntarioId && i.Status != "cancelada")
            .ToListAsync();

    public async Task<InscricaoAcaoSocial?> GetByAcaoSocialAndVoluntarioAsync(int acaoSocialId, int voluntarioId) =>
        await context.InscricoesAcoesSociais
            .FirstOrDefaultAsync(i => i.AcaoSocialId == acaoSocialId && i.VoluntarioId == voluntarioId && i.Status != "cancelada");
}
