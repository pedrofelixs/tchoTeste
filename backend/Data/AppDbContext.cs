using Microsoft.EntityFrameworkCore;
using TCHO.Models;

namespace TCHO.Data;


public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Voluntario> Voluntarios => Set<Voluntario>();
    public DbSet<Ong> Ongs => Set<Ong>();
    public DbSet<Empresa> Empresas => Set<Empresa>();
    public DbSet<AcaoSocial> AcoesSociais => Set<AcaoSocial>();
    public DbSet<InscricaoAcaoSocial> InscricoesAcoesSociais => Set<InscricaoAcaoSocial>();
    public DbSet<InscricaoVoluntario> InscricoesVoluntarios => Set<InscricaoVoluntario>();
    public DbSet<RegrasCupom> RegrasCupons => Set<RegrasCupom>();
    public DbSet<Cupom> Cupons => Set<Cupom>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>()
            .Property(u => u.Role)
            .HasConversion<string>();

        modelBuilder.Entity<User>()
            .Property(u => u.Status)
            .HasConversion<string>()
            .HasDefaultValue(UserStatus.Ativo);

        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<User>()
            .HasIndex(u => u.CPF)
            .IsUnique();

        modelBuilder.Entity<Voluntario>()
            .HasIndex(v => v.CPF)
            .IsUnique();

        modelBuilder.Entity<Ong>()
            .HasIndex(o => o.CNPJ)
            .IsUnique();

        modelBuilder.Entity<Empresa>()
            .HasIndex(e => e.CNPJ)
            .IsUnique();

        modelBuilder.Entity<AcaoSocial>()
            .HasOne(a => a.Ong)
            .WithMany()
            .HasForeignKey(a => a.OngId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<InscricaoAcaoSocial>()
            .HasIndex(i => new { i.AcaoSocialId, i.VoluntarioId })
            .IsUnique();

        modelBuilder.Entity<RegrasCupom>()
            .HasIndex(r => new { r.EmpresaId, r.AcaoSocialId })
            .IsUnique();

        modelBuilder.Entity<RegrasCupom>()
            .HasOne(r => r.AcaoSocial)
            .WithMany()
            .HasForeignKey(r => r.AcaoSocialId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Cupom>()
            .HasIndex(c => c.Token)
            .IsUnique();
    }
}
