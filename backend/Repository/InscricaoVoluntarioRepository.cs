using Microsoft.EntityFrameworkCore;
using TCHO.Data;
using TCHO.Interfaces.Repository;
using TCHO.Models;

namespace TCHO.Repository;

public class InscricaoVoluntarioRepository(AppDbContext context) : IInscricaoVoluntarioRepository
{
    public async Task<InscricaoVoluntario> AddAsync(InscricaoVoluntario inscricao)
    {
        context.InscricoesVoluntarios.Add(inscricao);
        await context.SaveChangesAsync();
        return inscricao;
    }

    public async Task<int> CountByAcaoSocialIdAsync(int acaoSocialId) =>
        await context.InscricoesVoluntarios
            .CountAsync(i => i.AcaoSocialId == acaoSocialId && i.Status != "cancelada");

    public async Task<Dictionary<int, int>> GetCountsByAcaoSocialAsync() =>
        await context.InscricoesVoluntarios
            .Where(i => i.Status != "cancelada")
            .GroupBy(i => i.AcaoSocialId)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count);

    public async Task<IEnumerable<InscricaoVoluntario>> GetByAcaoSocialIdAsync(int acaoSocialId) =>
        await context.InscricoesVoluntarios
            .Where(i => i.AcaoSocialId == acaoSocialId)
            .OrderBy(i => i.DataInscricao)
            .ToListAsync();

    public async Task<InscricaoVoluntario?> GetByIdAsync(int id) =>
        await context.InscricoesVoluntarios
            .FirstOrDefaultAsync(i => i.Id == id);

    public async Task UpdateAsync(InscricaoVoluntario inscricao)
    {
        context.InscricoesVoluntarios.Update(inscricao);
        await context.SaveChangesAsync();
    }

    public async Task DeleteAsync(InscricaoVoluntario inscricao)
    {
        context.InscricoesVoluntarios.Remove(inscricao);
        await context.SaveChangesAsync();
    }
}
