using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace UniManage.Models
{
    public class Submission
    {
        [Key]
        public int Id { get; set; }

        public int AssignmentId { get; set; }
        [ForeignKey("AssignmentId")]
        public virtual Assignment? Assignment { get; set; }

        public int StudentId { get; set; }
        [ForeignKey("StudentId")]
        public virtual User? Student { get; set; }

        public int CourseId { get; set; }
        // Course is redundant if Assignment already tracks course, but matched original model
        [ForeignKey("CourseId")]
        public virtual Course? Course { get; set; }

        [Required]
        public string FileUrl { get; set; } = string.Empty;

        public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;

        public string? Grade { get; set; }
        public string? Feedback { get; set; }
        public string? MarkedFileUrl { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
