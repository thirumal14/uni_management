using System.ComponentModel.DataAnnotations;

namespace UniManage.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        public string? Username { get; set; }

        [Required]
        public string Password { get; set; } = string.Empty; // Store hashed password

        [Required]
        public string Role { get; set; } = "student"; // student, lecturer, admin

        public string? StudentId { get; set; }
        public string? NIC { get; set; }
        public string? DOB { get; set; }
        public string? Contact { get; set; }
        public string? ProfilePicture { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
