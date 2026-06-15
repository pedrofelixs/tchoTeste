using Microsoft.EntityFrameworkCore;
using TCHO.Data;
using TCHO.Interfaces.Repository;
using TCHO.Models;

namespace TCHO.Repository;

public class CupomRepository(AppDbContext context) : ICupomRepository
{
    public async Task<Cupom> AddAsync(Cupom cupom)
    {
        context.Cupons.Add(cupom);
        await context.SaveChangesAsync();
        return cupom;
    }

    public async Task<IEnumerable<Cupom>> GetByVoluntarioIdAsync(int voluntarioId) =>
        await context.Cupons
            .Include(c => c.RegrasCupom)
                .ThenInclude(r => r.Empresa)
            .Include(c => c.RegrasCupom)
                .ThenInclude(r => r.AcaoSocial)
            .Where(c => c.VoluntarioId == voluntarioId)
            .OrderByDescending(c => c.EmitidoEm)
            .ToListAsync();

    public async Task<Cupom?> GetByTokenAsync(string token) =>
        await context.Cupons
            .Include(c => c.RegrasCupom)
                .ThenInclude(r => r.Empresa)
            .Include(c => c.RegrasCupom)
                .ThenInclude(r => r.AcaoSocial)
            .Include(c => c.Voluntario)
            .FirstOrDefaultAsync(c => c.Token == token);

    public async Task<Cupom?> GetByIdAsync(int id) =>
        await context.Cupons
            .Include(c => c.RegrasCupom)
                .ThenInclude(r => r.Empresa)
            .Include(c => c.RegrasCupom)
                .ThenInclude(r => r.AcaoSocial)
            .Include(c => c.Voluntario)
            .FirstOrDefaultAsync(c => c.Id == id);

    public async Task UpdateAsync(Cupom cupom)
    {
        context.Cupons.Update(cupom);
        await context.SaveChangesAsync();
    }

    public async Task<bool> ExistsForVoluntarioAndRegraAsync(int voluntarioId, int regraCupomId) =>
        await context.Cupons
            .AnyAsync(c => c.VoluntarioId == voluntarioId && c.RegraCupomId == regraCupomId);

    public async Task<int> CountByRegraAsync(int regraCupomId) =>
        await context.Cupons.CountAsync(c => c.RegraCupomId == regraCupomId);
}
