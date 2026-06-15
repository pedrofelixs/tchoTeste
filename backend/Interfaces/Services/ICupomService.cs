using TCHO.Models;

namespace TCHO.Interfaces.Services;

public interface ICupomService
{
    Task<Cupom?> EmitirParaVoluntarioAsync(int voluntarioId, int acaoSocialId);
    Task<IEnumerable<Cupom>> GetByVoluntarioAsync(int voluntarioId);
    Task<Cupom> ResgatarAsync(string token);
    Task<object?> GetPublicoAsync(string token);
}
