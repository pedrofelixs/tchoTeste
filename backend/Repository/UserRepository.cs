using Microsoft.EntityFrameworkCore;
using TCHO.Data;
using TCHO.Interfaces.Repository;
using TCHO.Models;

namespace TCHO.Repository;

public class UserRepository(AppDbContext context) : IUserRepository
{
    public async Task<User?> GetByEmailAsync(string email) =>
        await context.Users.FirstOrDefaultAsync(u => u.Email == email);

    public async Task<User?> GetByIdAsync(int id) =>
        await context.Users.FindAsync(id);

    public async Task<IEnumerable<User>> GetAllAsync() =>
        await context.Users.OrderBy(u => u.Nome).ToListAsync();

    public async Task<User?> GetByResetTokenAsync(string token) =>
        await context.Users.FirstOrDefaultAsync(u => u.PasswordResetToken == token);

    public async Task DeleteAsync(User user)
    {
        context.Users.Remove(user);
        await context.SaveChangesAsync();
    }

    public async Task<bool> EmailExistsAsync(string email) =>
        await context.Users.AnyAsync(u => u.Email == email);

    public async Task AddAsync(User user)
    {
        context.Users.Add(user);
        await context.SaveChangesAsync();
    }

    public async Task UpdateAsync(User user)
    {
        context.Users.Update(user);
        await context.SaveChangesAsync();
    }
}
