using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace UniManage.Models
{
    public class Course
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        public string CourseId { get; set; } = string.Empty; // e.g. CS101

        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Required]
        public string Program { get; set; } = "Software Engineering"; // Enum-ish string

        [Range(1, 6)]
        public int Semester { get; set; } = 1;

        public int LecturerId { get; set; }
        [ForeignKey("LecturerId")]
        public virtual User? Lecturer { get; set; }

        public int CapacityLimit { get; set; } = 40;

        public string? Prerequisites { get; set; } // Comma-separated or serialized

        public virtual ICollection<Assignment> Assignments { get; set; } = new List<Assignment>();
        public virtual ICollection<User> Students { get; set; } = new List<User>(); // Many-to-many students

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
