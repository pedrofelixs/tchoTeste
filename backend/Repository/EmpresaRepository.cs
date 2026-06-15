using Microsoft.EntityFrameworkCore;
using TCHO.Data;
using TCHO.Interfaces.Repository;
using TCHO.Models;

namespace TCHO.Repository;

public class EmpresaRepository(AppDbContext context) : IEmpresaRepository
{
    public async Task<IEnumerable<Empresa>> GetAllAsync() =>
        await context.Empresas.ToListAsync();

    public async Task<Empresa?> GetByIdAsync(int id) =>
        await context.Empresas.FindAsync(id);

    public async Task<Empresa?> GetByEmailAsync(string email) =>
        await context.Empresas.FirstOrDefaultAsync(e => e.Email == email);

    public async Task AddAsync(Empresa empresa)
    {
        context.Empresas.Add(empresa);
        await context.SaveChangesAsync();
    }

    public async Task UpdateAsync(Empresa empresa)
    {
        context.Empresas.Update(empresa);
        await context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Empresa empresa)
    {
        context.Empresas.Remove(empresa);
        await context.SaveChangesAsync();
    }
}
