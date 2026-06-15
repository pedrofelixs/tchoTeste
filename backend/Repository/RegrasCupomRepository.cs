using Microsoft.EntityFrameworkCore;
using TCHO.Data;
using TCHO.Interfaces.Repository;
using TCHO.Models;

namespace TCHO.Repository;

public class RegrasCupomRepository(AppDbContext context) : IRegrasCupomRepository
{
    public async Task<RegrasCupom> AddAsync(RegrasCupom regra)
    {
        context.RegrasCupons.Add(regra);
        await context.SaveChangesAsync();
        return regra;
    }

    public async Task<IEnumerable<RegrasCupom>> GetAllAsync() =>
        await context.RegrasCupons
            .Include(r => r.Empresa)
            .Include(r => r.AcaoSocial)
            .OrderByDescending(r => r.CriadoEm)
            .ToListAsync();

    public async Task<IEnumerable<RegrasCupom>> GetByEmpresaIdAsync(int empresaId) =>
        await context.RegrasCupons
            .Include(r => r.AcaoSocial)
            .Where(r => r.EmpresaId == empresaId)
            .OrderByDescending(r => r.CriadoEm)
            .ToListAsync();

    public async Task<RegrasCupom?> GetByIdAsync(int id) =>
        await context.RegrasCupons
            .Include(r => r.Empresa)
            .Include(r => r.AcaoSocial)
            .FirstOrDefaultAsync(r => r.Id == id);

    public async Task<RegrasCupom?> GetByEmpresaAndAcaoAsync(int empresaId, int acaoSocialId) =>
        await context.RegrasCupons
            .FirstOrDefaultAsync(r => r.EmpresaId == empresaId && r.AcaoSocialId == acaoSocialId);

    public async Task<RegrasCupom?> GetByAcaoSocialIdAsync(int acaoSocialId) =>
        await context.RegrasCupons
            .Include(r => r.Empresa)
            .Include(r => r.AcaoSocial)
            .FirstOrDefaultAsync(r => r.AcaoSocialId == acaoSocialId);

    public async Task<bool> ExistsForAcaoSocialAsync(int acaoSocialId) =>
        await context.RegrasCupons.AnyAsync(r => r.AcaoSocialId == acaoSocialId);

    public async Task<HashSet<int>> GetAcaoSocialIdsPatrocinadasAsync() =>
        (await context.RegrasCupons
            .Where(r => r.AcaoSocialId != null)
            .Select(r => r.AcaoSocialId!.Value)
            .ToListAsync())
        .ToHashSet();

    public async Task UpdateAsync(RegrasCupom regra)
    {
        context.RegrasCupons.Update(regra);
        await context.SaveChangesAsync();
    }

    public async Task DeleteAsync(RegrasCupom regra)
    {
        context.RegrasCupons.Remove(regra);
        await context.SaveChangesAsync();
    }
}
