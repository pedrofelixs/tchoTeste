using System.Net;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TCHO.Models;

namespace TCHO.Middlewares;

public class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An unexpected error occurred.");
            await HandleExceptionAsync(context, ex);
        }
    }

    private static Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";
        
        var statusCode = HttpStatusCode.InternalServerError;
        var message = "An error occurred while processing your request.";
        var details = exception.Message;

        // Tratar erros de violação de Unique Index (ex: CPF já cadastrado)
        if (exception is DbUpdateException dbEx && dbEx.InnerException != null)
        {
            var innerMsg = dbEx.InnerException.Message.ToLower();
            
            if (innerMsg.Contains("unique constraint") || innerMsg.Contains("duplicate key"))
            {
                statusCode = HttpStatusCode.Conflict; // 409
                message = "Não foi possível concluir o cadastro pois um ou mais dados fornecidos (como CPF, CNPJ ou E-mail) já estão cadastrados no sistema.";
                details = dbEx.InnerException.Message;
            }
        }
        else if (exception is InvalidOperationException invEx)
        {
            statusCode = HttpStatusCode.BadRequest; // 400
            message = invEx.Message;
            details = null;
        }
        else if (exception is UnauthorizedAccessException unAuthEx)
        {
            statusCode = HttpStatusCode.Unauthorized; // 401
            message = unAuthEx.Message;
            details = null;
        }

        context.Response.StatusCode = (int)statusCode;

        var errorResponse = new ErrorResponse
        {
            Message = message,
            Details = details
        };

        var json = JsonSerializer.Serialize(errorResponse, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        return context.Response.WriteAsync(json);
    }
}
