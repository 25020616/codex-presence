using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Globalization;
using System.Windows.Forms;

internal sealed class UsageMetricCard : Control
{
    private static readonly Color Track = Color.FromArgb(47, 62, 89);
    private readonly string title;
    private readonly string icon;
    private readonly bool accent;
    private readonly Font captionFont = new Font(PresenceTheme.FontFamily, 8F, FontStyle.Bold);
    private readonly Font valueFont = new Font(PresenceTheme.FontFamily, 17F, FontStyle.Bold);
    private readonly Font detailFont = new Font(PresenceTheme.FontFamily, 8F);
    private readonly ToolTip tooltip = new ToolTip();
    private readonly Timer timer = new Timer { Interval = 16 };
    private string value = "—";
    private string detail = String.Empty;
    private string progressLabel = String.Empty;
    private double? fraction;
    private double previous, displayed;
    private int startedAt;

    public UsageMetricCard(string title, string icon, bool accent)
    {
        this.title = title;
        this.icon = icon;
        this.accent = accent;
        BackColor = PresenceTheme.Background;
        TabStop = false;
        AccessibleName = title;
        AccessibleRole = AccessibleRole.StaticText;
        SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer |
            ControlStyles.ResizeRedraw | ControlStyles.Opaque, true);
        timer.Tick += Animate;
    }

    public void SetValues(string value, string detail, double? fraction, string progressLabel = null)
    {
        value = String.IsNullOrEmpty(value) ? "—" : value;
        detail = detail ?? String.Empty;
        progressLabel = progressLabel ?? String.Empty;
        if (fraction.HasValue)
        {
            double amount = fraction.Value;
            fraction = Double.IsNaN(amount) || Double.IsInfinity(amount) ? (double?)null : Math.Max(0D, Math.Min(1D, amount));
        }

        if (this.value == value && this.detail == detail && this.fraction == fraction && this.progressLabel == progressLabel) return;
        this.value = value;
        this.detail = detail;
        this.progressLabel = progressLabel;
        if (this.fraction != fraction)
        {
            this.fraction = fraction;
            if (fraction.HasValue && IsHandleCreated && Visible && PresenceMotion.AnimationEnabled())
            {
                previous = displayed;
                startedAt = Environment.TickCount;
                timer.Start();
            }
            else FinishAnimation();
        }

        string summary = detail.Length == 0 ? value : value + " · " + detail;
        if (fraction.HasValue && progressLabel.Length > 0)
            summary += "\n" + progressLabel + ": " + fraction.Value.ToString("P0", CultureInfo.CurrentCulture);
        AccessibleDescription = summary;
        tooltip.SetToolTip(this, title + "\n" + summary);
        Invalidate();
    }

    protected override void OnPaint(PaintEventArgs args)
    {
        PresenceControlPaint.Backdrop(this, args);
        Graphics graphics = args.Graphics;
        float scale = DeviceDpi / 96F;
        int padding = (int)Math.Round(12 * scale);
        if (Width < padding * 2 + 1 || Height < padding * 2 + 1) return;
        graphics.SmoothingMode = SmoothingMode.AntiAlias;
        var face = new Rectangle(0, 0, Width - 1, Height - 1);
        using (var shape = RoundedSurface.Round(face, (int)(16 * scale)))
        {
            PresenceControlPaint.Glass(graphics, shape, face,
                accent ? PresenceTheme.GlassLight : PresenceTheme.Surface,
                accent ? PresenceTheme.Selected : PresenceTheme.GlassDark,
                PresenceTheme.Border, accent);
            if (accent) DrawSheen(graphics, shape);
        }

        int iconSize = (int)(22 * scale), titleX = padding + iconSize + (int)(7 * scale);
        DrawIcon(graphics, new Rectangle(padding, padding, iconSize, iconSize));
        TextRenderer.DrawText(graphics, title, captionFont, Rectangle.FromLTRB(titleX, padding, Width - padding, padding + iconSize),
            PresenceTheme.Secondary, PresenceControlPaint.TextFlags | TextFormatFlags.NoPadding);
        TextRenderer.DrawText(graphics, value, valueFont, new Rectangle(padding, (int)(39 * scale), Width - 2 * padding, (int)(29 * scale)),
            PresenceTheme.Foreground, PresenceControlPaint.TextFlags | TextFormatFlags.NoPadding);
        TextRenderer.DrawText(graphics, detail, detailFont, new Rectangle(padding, (int)(70 * scale), Width - 2 * padding, (int)(19 * scale)),
            PresenceTheme.Secondary, PresenceControlPaint.TextFlags | TextFormatFlags.NoPadding);

        int trackHeight = Math.Max(3, (int)Math.Round(4 * scale));
        DrawBar(graphics, new Rectangle(padding, Height - trackHeight - (int)(8 * scale), Width - 2 * padding, trackHeight));
    }

    private void DrawSheen(Graphics graphics, GraphicsPath face)
    {
        var state = graphics.Save();
        try
        {
            graphics.SetClip(face, CombineMode.Intersect);
            using (var tint = new SolidBrush(Color.FromArgb(13, PresenceTheme.Accent)))
            {
                graphics.FillPolygon(tint, new[] { new PointF(Width * .47F, 0F), new PointF(Width * .65F, 0F),
                    new PointF(Width * .22F, Height), new PointF(Width * .04F, Height) });
            }
        }
        finally { graphics.Restore(state); }
    }

    private void DrawIcon(Graphics graphics, Rectangle bounds)
    {
        using (var shape = RoundedSurface.Round(bounds, (int)(bounds.Width * .28F)))
        {
            PresenceControlPaint.Glass(graphics, shape, bounds, PresenceTheme.Selected, PresenceTheme.Surface,
                PresenceControlPaint.Alpha(PresenceTheme.TopLight, .6F), false);
        }

        var state = graphics.Save();
        try
        {
            graphics.TranslateTransform(bounds.Left, bounds.Top);
            graphics.ScaleTransform(bounds.Width / 22F, bounds.Height / 22F);
            using (var pen = new Pen(PresenceTheme.Accent, 1.15F) { StartCap = LineCap.Round, EndCap = LineCap.Round, LineJoin = LineJoin.Round })
            {
                switch (icon)
                {
                    case "fresh":
                    case "bolt":
                        graphics.DrawLines(pen, new[] { new PointF(12.7F, 5.3F), new PointF(8.2F, 11.4F),
                            new PointF(12.7F, 11.4F), new PointF(9.6F, 17F) });
                        break;
                    case "cache":
                    case "database":
                        graphics.DrawEllipse(pen, 6.5F, 5.5F, 9F, 4F);
                        graphics.DrawLine(pen, 6.5F, 7.5F, 6.5F, 13.9F);
                        graphics.DrawLine(pen, 15.5F, 7.5F, 15.5F, 13.9F);
                        graphics.DrawArc(pen, 6.5F, 9.1F, 9F, 4F, 0F, 180F);
                        graphics.DrawArc(pen, 6.5F, 12F, 9F, 4F, 0F, 180F);
                        break;
                    case "context":
                    case "document":
                        graphics.DrawRectangle(pen, 7F, 5.5F, 8F, 11F);
                        graphics.DrawLine(pen, 9F, 9.2F, 13F, 9.2F);
                        graphics.DrawLine(pen, 9F, 12.3F, 13F, 12.3F);
                        break;
                    default:
                        graphics.DrawEllipse(pen, 5.7F, 5.7F, 10.6F, 10.6F);
                        graphics.DrawLines(pen, new[] { new PointF(11F, 7.9F), new PointF(11F, 11.2F), new PointF(13.2F, 12.6F) });
                        break;
                }
            }
        }
        finally { graphics.Restore(state); }
    }

    private void DrawBar(Graphics graphics, Rectangle bounds)
    {
        using (var shape = RoundedSurface.Round(bounds, bounds.Height / 2))
        using (var trackBrush = new SolidBrush(Track))
        {
            graphics.FillPath(trackBrush, shape);
            float filled = (float)(displayed * bounds.Width);
            if (!fraction.HasValue || filled <= 0F) return;

            Color tint = icon == "cache" || icon == "database" ? PresenceTheme.Green : PresenceTheme.AccentStrong;
            var state = graphics.Save();
            try
            {
                graphics.SetClip(shape, CombineMode.Intersect);
                using (var fill = new LinearGradientBrush(bounds, tint, PresenceTheme.Accent, LinearGradientMode.Horizontal))
                {
                    if (filled < bounds.Height) graphics.FillRectangle(fill, bounds.X, bounds.Y, filled, bounds.Height);
                    else
                    {
                        var progress = new Rectangle(bounds.X, bounds.Y, (int)Math.Round(filled), bounds.Height);
                        using (var round = RoundedSurface.Round(progress, bounds.Height / 2)) graphics.FillPath(fill, round);
                    }
                }
            }
            finally { graphics.Restore(state); }
        }
    }

    private void Animate(object sender, EventArgs args)
    {
        double time = Math.Min(1D, unchecked(Environment.TickCount - startedAt) / 210D);
        double rest = 1D - time;
        displayed = previous + (fraction.GetValueOrDefault() - previous) * (1D - rest * rest * rest);
        if (time >= 1D) FinishAnimation();
        Invalidate();
    }

    private void FinishAnimation()
    {
        timer.Stop();
        displayed = fraction.GetValueOrDefault();
    }

    protected override void OnVisibleChanged(EventArgs args)
    {
        base.OnVisibleChanged(args);
        if (!Visible && timer != null) FinishAnimation();
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing)
        {
            timer.Dispose();
            tooltip.Dispose();
            captionFont.Dispose();
            valueFont.Dispose();
            detailFont.Dispose();
        }
        base.Dispose(disposing);
    }
}
