using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Services;

public class EmpresaService(IEmpresaRepository repository) : IEmpresaService
{
    public async Task<IEnumerable<Empresa>> GetAllAsync() =>
        await repository.GetAllAsync();

    public async Task<Empresa> GetByIdAsync(int id) =>
        await repository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Empresa não encontrada.");

    public async Task<Empresa> CreateAsync(EmpresaRequest request)
    {
        var empresa = new Empresa
        {
            RazaoSocial = request.RazaoSocial,
            NomeFantasia = request.NomeFantasia,
            CNPJ = request.CNPJ,
            Email = request.Email,
            Telefone = request.Telefone,
            Segmento = request.Segmento,
            Setor = request.Setor,
            Cidade = request.Cidade,
            Estado = request.Estado,
            CEP = request.CEP
        };

        await repository.AddAsync(empresa);
        return empresa;
    }

    public async Task<Empresa> UpdateAsync(int id, EmpresaRequest request)
    {
        var empresa = await GetByIdAsync(id);

        empresa.RazaoSocial = request.RazaoSocial;
        empresa.NomeFantasia = request.NomeFantasia;
        empresa.CNPJ = request.CNPJ;
        empresa.Email = request.Email;
        empresa.Telefone = request.Telefone;
        empresa.Segmento = request.Segmento;
        empresa.Setor = request.Setor;
        empresa.Cidade = request.Cidade;
        empresa.Estado = request.Estado;
        empresa.CEP = request.CEP;

        await repository.UpdateAsync(empresa);
        return empresa;
    }

    public async Task DeleteAsync(int id)
    {
        var empresa = await GetByIdAsync(id);
        await repository.DeleteAsync(empresa);
    }
}
