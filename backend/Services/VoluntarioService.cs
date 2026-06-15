using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Services;

public class VoluntarioService(IVoluntarioRepository repository) : IVoluntarioService
{
    public async Task<IEnumerable<Voluntario>> GetAllAsync() =>
        await repository.GetAllAsync();

    public async Task<Voluntario> GetByIdAsync(int id) =>
        await repository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Voluntário não encontrado.");

    public async Task<Voluntario> CreateAsync(VoluntarioRequest request)
    {
        var voluntario = new Voluntario
        {
            Nome = request.Nome,
            CPF = request.CPF,
            Email = request.Email,
            Telefone = request.Telefone,
            DataNascimento = request.DataNascimento,
            Habilidades = request.Habilidades,
            Disponibilidade = request.Disponibilidade,
            Cidade = request.Cidade,
            Estado = request.Estado
        };

        await repository.AddAsync(voluntario);
        return voluntario;
    }

    public async Task<Voluntario> UpdateAsync(int id, VoluntarioRequest request)
    {
        var voluntario = await GetByIdAsync(id);

        voluntario.Nome = request.Nome;
        voluntario.CPF = request.CPF;
        voluntario.Email = request.Email;
        voluntario.Telefone = request.Telefone;
        voluntario.DataNascimento = request.DataNascimento;
        voluntario.Habilidades = request.Habilidades;
        voluntario.Disponibilidade = request.Disponibilidade;
        voluntario.Cidade = request.Cidade;
        voluntario.Estado = request.Estado;

        await repository.UpdateAsync(voluntario);
        return voluntario;
    }

    public async Task DeleteAsync(int id)
    {
        var voluntario = await GetByIdAsync(id);
        await repository.DeleteAsync(voluntario);
    }
}
