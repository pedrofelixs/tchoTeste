using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Services;

public class RegrasCupomService(IRegrasCupomRepository repository) : IRegrasCupomService
{
    public async Task<RegrasCupom> CreateAsync(int empresaId, RegrasCupomRequest request)
    {
        var existing = await repository.GetByEmpresaAndAcaoAsync(empresaId, request.AcaoSocialId);
        if (existing is not null)
            throw new InvalidOperationException("Já existe uma regra de cupom para esta empresa nesta ação social.");

        var validadeDias = request.ValidadeDias > 0 ? request.ValidadeDias : 30;

        var regra = new RegrasCupom
        {
            EmpresaId     = empresaId,
            AcaoSocialId  = request.AcaoSocialId,
            Beneficio     = request.Beneficio,
            ValidadeDias  = validadeDias,
            LimiteEmissao = request.LimiteEmissao,
            CriadoEm      = DateTime.UtcNow,
        };

        return await repository.AddAsync(regra);
    }

    public async Task<IEnumerable<RegrasCupom>> GetAllAsync() =>
        await repository.GetAllAsync();

    public async Task<IEnumerable<RegrasCupom>> GetByEmpresaAsync(int empresaId) =>
        await repository.GetByEmpresaIdAsync(empresaId);

    public async Task<RegrasCupom> GetByIdAsync(int id) =>
        await repository.GetByIdAsync(id)
        ?? throw new KeyNotFoundException("Regra de cupom não encontrada.");

    public async Task<RegrasCupom> UpdateAsync(int id, int empresaId, RegrasCupomRequest request)
    {
        var regra = await GetByIdAsync(id);
        if (regra.EmpresaId != empresaId)
            throw new UnauthorizedAccessException("Você não tem permissão para editar esta regra.");

        var duplicate = await repository.GetByEmpresaAndAcaoAsync(empresaId, request.AcaoSocialId);
        if (duplicate is not null && duplicate.Id != id)
            throw new InvalidOperationException("Já existe uma regra de cupom para esta empresa nesta ação social.");

        regra.AcaoSocialId  = request.AcaoSocialId;
        regra.Beneficio     = request.Beneficio;
        regra.ValidadeDias  = request.ValidadeDias > 0 ? request.ValidadeDias : 30;
        regra.LimiteEmissao = request.LimiteEmissao;

        await repository.UpdateAsync(regra);
        return regra;
    }

    public async Task DeleteAsync(int id, int empresaId)
    {
        var regra = await GetByIdAsync(id);
        if (regra.EmpresaId != empresaId)
            throw new UnauthorizedAccessException("Você não tem permissão para excluir esta regra.");

        await repository.DeleteAsync(regra);
    }
}
