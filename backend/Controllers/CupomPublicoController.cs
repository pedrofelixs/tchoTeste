using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Controllers;

[ApiController]
[Route("api/r")]
[AllowAnonymous]
public class CupomPublicoController(ICupomService cupomService) : ControllerBase
{
    [HttpGet("{token}")]
    public async Task<IActionResult> GetPublico(string token)
    {
        var cupom = await cupomService.GetPublicoAsync(token);
        if (cupom is null)
            return NotFound(new ErrorResponse { Message = "Cupom não encontrado." });
        return Ok(cupom);
    }
}
