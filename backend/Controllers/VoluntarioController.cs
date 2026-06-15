using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Controllers;

[ApiController]
[Route("api/voluntarios")]
[Authorize]
public class VoluntarioController(IVoluntarioService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id) =>
        Ok(await service.GetByIdAsync(id));

    [HttpPost]
    [Authorize(Policy = "AdminOrVoluntario")]
    public async Task<IActionResult> Create([FromBody] VoluntarioRequest request)
    {
        var voluntario = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = voluntario.Id }, voluntario);
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "AdminOrVoluntario")]
    public async Task<IActionResult> Update(int id, [FromBody] VoluntarioRequest request) =>
        Ok(await service.UpdateAsync(id, request));

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id)
    {
        await service.DeleteAsync(id);
        return NoContent();
    }
}
