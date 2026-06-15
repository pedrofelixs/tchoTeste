using TCHO.Models;

namespace TCHO.Interfaces.Repository;

public interface IAcaoSocialRepository
{
    Task<IEnumerable<AcaoSocial>> GetAllAsync();
    Task<AcaoSocial?> GetByIdAsync(int id);
    Task AddAsync(AcaoSocial acao);
    Task UpdateAsync(AcaoSocial acao);
    Task DeleteAsync(AcaoSocial acao);
}
