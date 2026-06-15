using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Services;

public class OngService(IOngRepository repository) : IOngService
{
    public async Task<IEnumerable<Ong>> GetAllAsync() =>
        await repository.GetAllAsync();

    public async Task<Ong> GetByIdAsync(int id) =>
        await repository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("ONG não encontrada.");

    public async Task<Ong> CreateAsync(OngRequest request)
    {
        var ong = new Ong
        {
            RazaoSocial = request.RazaoSocial,
            NomeFantasia = request.NomeFantasia,
            CNPJ = request.CNPJ,
            Email = request.Email,
            Telefone = request.Telefone,
            AreaAtuacao = request.AreaAtuacao,
            Descricao = request.Descricao,
            Site = request.Site,
            Cidade = request.Cidade,
            Estado = request.Estado,
            CEP = request.CEP
        };

        await repository.AddAsync(ong);
        return ong;
    }

    public async Task<Ong> UpdateAsync(int id, OngRequest request)
    {
        var ong = await GetByIdAsync(id);

        ong.RazaoSocial = request.RazaoSocial;
        ong.NomeFantasia = request.NomeFantasia;
        ong.CNPJ = request.CNPJ;
        ong.Email = request.Email;
        ong.Telefone = request.Telefone;
        ong.AreaAtuacao = request.AreaAtuacao;
        ong.Descricao = request.Descricao;
        ong.Site = request.Site;
        ong.Cidade = request.Cidade;
        ong.Estado = request.Estado;
        ong.CEP = request.CEP;

        await repository.UpdateAsync(ong);
        return ong;
    }

    public async Task DeleteAsync(int id)
    {
        var ong = await GetByIdAsync(id);
        await repository.DeleteAsync(ong);
    }
}
