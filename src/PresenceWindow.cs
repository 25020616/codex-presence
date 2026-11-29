using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;
using System.Windows.Forms;

internal static class PresenceTheme
{
    public static readonly Color Background = Color.FromArgb(12, 17, 29);
    public static readonly Color Sidebar = Color.FromArgb(18, 28, 48);
    public static readonly Color Surface = Color.FromArgb(22, 32, 52);
    public static readonly Color Hover = Color.FromArgb(42, 60, 94);
    public static readonly Color Pressed = Color.FromArgb(29, 44, 72);
    public static readonly Color Selected = Color.FromArgb(38, 57, 91);
    public static readonly Color Foreground = Color.FromArgb(237, 242, 255);
    public static readonly Color Secondary = Color.FromArgb(186, 200, 224);
    public static readonly Color Muted = Color.FromArgb(151, 171, 202);
    public static readonly Color Border = Color.FromArgb(54, 73, 106);
    public static readonly Color Accent = Color.FromArgb(181, 211, 255);
    public static readonly Color AccentStrong = Color.FromArgb(129, 159, 243);
    public static readonly Color AccentInk = Color.FromArgb(12, 26, 50);
    public static readonly Color GlassLight = Color.FromArgb(39, 59, 96);
    public static readonly Color GlassDark = Color.FromArgb(19, 28, 48);
    public static readonly Color TopLight = Color.FromArgb(96, 125, 174);
    public static readonly Color Focus = Color.FromArgb(175, 205, 255);
    public static readonly Color Green = Color.FromArgb(125, 220, 182);
    public const string FontFamily = "Segoe UI";
}

internal sealed class PresenceWindow : Form
{
    private readonly Func<PresenceView> readView;
    private readonly Action<string, bool> changeSetting;
    private readonly System.Windows.Forms.Timer refreshTimer;
    private readonly Panel readingColumn;
    private readonly RoundedSurface sidebar;
    private readonly Panel overview;
    private readonly Panel appearance;
    private readonly Panel usageRow;
    private readonly UsageMetricCard freshCard;
    private readonly UsageMetricCard cacheCard;
    private readonly UsageMetricCard contextCard;
    private readonly UsageMetricCard sessionCard;
    private readonly NavigationButton overviewNav;
    private readonly NavigationButton appearanceNav;
    private readonly Label breadcrumb;
    private readonly Label title;
    private readonly Label titleAccent;
    private readonly Label subtitle;
    private readonly Label connection;
    private readonly StatusDot statusDot;
    private readonly Label details;
    private readonly Label state;
    private readonly Label elapsed;
    private readonly Label previewStatus;
    private readonly Label pausedNotice;
    private readonly Label modelValue;
    private readonly Label modelStatus;
    private readonly PictureBox artwork;
    private readonly TerminalTile fallbackArtwork;
    private readonly SettingSwitch modelSwitch;
    private readonly SettingSwitch animationSwitch;
    private readonly SettingSwitch classicSwitch;
    private readonly SettingSwitch startupSwitch;
    private readonly Button pauseButton;
    private bool refreshing;
    private bool settingsSelected;

    public PresenceWindow(Func<PresenceView> readView, Action<string, bool> changeSetting)
    {
        SuspendLayout();
        this.readView = readView;
        this.changeSetting = changeSetting;
        Text = "Codex Presence";
        Icon = PresenceArtwork.TrayIcon();
        AccessibleName = Text;
        ClientSize = new Size(1000, 719);
        MinimumSize = new Size(920, 656);
        BackColor = PresenceTheme.Background;
        ForeColor = PresenceTheme.Foreground;
        Font = new Font(PresenceTheme.FontFamily, 10F);
        AutoScaleDimensions = new SizeF(96F, 96F);
        AutoScaleMode = AutoScaleMode.Dpi;
        StartPosition = FormStartPosition.CenterScreen;
        DoubleBuffered = true;

        readingColumn = new Panel { Location = new Point(234, 0), Size = new Size(736, 719), BackColor = Color.Transparent };
        Controls.Add(readingColumn);

        sidebar = new RoundedSurface { Dock = DockStyle.Left, Size = new Size(204, 719), CornerRadius = 0,
            BackColor = PresenceTheme.Sidebar, BorderColor = PresenceTheme.Border,
            GlassTop = Color.FromArgb(19, 29, 49), GlassBottom = Color.FromArgb(15, 23, 39) };
        Controls.Add(sidebar);
        sidebar.Controls.Add(new TerminalTile { Location = new Point(20, 26), Size = new Size(40, 40) });
        AddLabel(sidebar, "Codex Presence", 71, 24, 125, 26, 11F, PresenceTheme.Foreground, FontStyle.Bold);
        AddLabel(sidebar, "Discord integration", 72, 49, 125, 17, 8F, PresenceTheme.Muted);
        overviewNav = new NavigationButton("Overview", "overview") { Location = new Point(13, 96), Size = new Size(178, 41), TabIndex = 0 };
        appearanceNav = new NavigationButton("Display", "appearance") { Location = new Point(13, 144), Size = new Size(178, 41), TabIndex = 1 };
        overviewNav.Click += (sender, args) => SelectPage(false);
        appearanceNav.Click += (sender, args) => SelectPage(true);
        sidebar.Controls.Add(overviewNav);
        sidebar.Controls.Add(appearanceNav);

        var status = new RoundedSurface { Location = new Point(13, 646), Size = new Size(178, 58), CornerRadius = 14,
            BackColor = PresenceTheme.GlassDark, BorderColor = PresenceTheme.Border, Anchor = AnchorStyles.Bottom | AnchorStyles.Left };
        sidebar.Controls.Add(status);
        statusDot = new StatusDot { Location = new Point(12, 17), Size = new Size(8, 8) };
        status.Controls.Add(statusDot);
        connection = AddLabel(status, PresenceConnectionStatus.Connecting, 26, 5, 146, 28, 8.5F, PresenceTheme.Foreground);
        AddLabel(status, "Local IPC · Windows x64", 26, 33, 146, 17, 8F, PresenceTheme.Muted);

        breadcrumb = AddLabel(readingColumn, "GIA HUY  /  CODEX × DISCORD", 1, 23, 500, 18, 8.5F, PresenceTheme.Accent, FontStyle.Bold);
        title = AddLabel(readingColumn, "Activity", 0, 44, 124, 43, 23F, PresenceTheme.Foreground, FontStyle.Bold);
        titleAccent = AddLabel(readingColumn, "in Codex", 125, 43, 305, 45, 23F, PresenceTheme.Accent, FontStyle.Italic, "Georgia");
        subtitle = AddLabel(readingColumn, "Preview the activity card shown on Discord.", 1, 92, 734, 24, 10F, PresenceTheme.Secondary);
        subtitle.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;

        overview = new Panel { Location = new Point(0, 136), Size = new Size(736, 386),
            Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right, BackColor = Color.Transparent };
        readingColumn.Controls.Add(overview);
        var preview = new RoundedSurface { Location = Point.Empty, Size = new Size(736, 185), CornerRadius = SurfaceRadius,
            BackColor = PresenceTheme.Surface, BorderColor = PresenceTheme.Border, Frosted = true,
            GlassTop = Color.FromArgb(33, 50, 82), GlassBottom = PresenceTheme.GlassDark,
            Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right };
        overview.Controls.Add(preview);
        AddLabel(preview, "DISCORD CARD PREVIEW", 21, 12, 240, 27, 8.5F, PresenceTheme.Accent, FontStyle.Bold);
        var previewBadge = new RoundedSurface { Location = new Point(560, 12), Size = new Size(154, 26), CornerRadius = 13,
            BackColor = PresenceTheme.Sidebar, BorderColor = PresenceTheme.Border, Anchor = AnchorStyles.Top | AnchorStyles.Right };
        preview.Controls.Add(previewBadge);
        previewStatus = AddLabel(previewBadge, "Not connected", 3, 1, 148, 24, 8.5F, PresenceTheme.Secondary, FontStyle.Bold);
        previewStatus.TextAlign = ContentAlignment.MiddleCenter;

        fallbackArtwork = new TerminalTile { Location = new Point(22, 50), Size = new Size(105, 105) };
        preview.Controls.Add(fallbackArtwork);
        artwork = new PictureBox { Location = fallbackArtwork.Location, Size = fallbackArtwork.Size,
            SizeMode = PictureBoxSizeMode.Zoom, BackColor = Color.Transparent,
            AccessibleName = "Codex activity artwork", Visible = false, TabStop = false };
        preview.Controls.Add(artwork);
        AddLabel(preview, "Codex", 149, 49, 410, 27, 14F, PresenceTheme.Foreground, FontStyle.Bold);
        details = AddLabel(preview, "Waiting for Codex", 150, 79, 556, 24, 11F, PresenceTheme.Foreground);
        state = AddLabel(preview, String.Empty, 150, 104, 556, 23, 10F, PresenceTheme.Secondary);
        details.Anchor = state.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        elapsed = AddLabel(preview, "Elapsed  ·  —", 150, 133, 556, 25, 10F, PresenceTheme.Accent, FontStyle.Bold);
        elapsed.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        pausedNotice = AddLabel(preview, "Sharing paused", 150, 133, 556, 25, 10F, PresenceTheme.Secondary, FontStyle.Bold);
        pausedNotice.Visible = false;
        pausedNotice.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;

        usageRow = new Panel { Location = new Point(0, 201), Size = new Size(736, 118), BackColor = Color.Transparent,
            Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right };
        overview.Controls.Add(usageRow);
        freshCard = new UsageMetricCard("Fresh tokens", "fresh", true);
        cacheCard = new UsageMetricCard("From cache", "cache", false);
        contextCard = new UsageMetricCard("Context used", "context", false);
        sessionCard = new UsageMetricCard("Session tokens", "session", false);
        usageRow.Controls.AddRange(new Control[] { freshCard, cacheCard, contextCard, sessionCard });

        var modelRow = new RoundedSurface { Location = new Point(0, 335), Size = new Size(736, 51), CornerRadius = 15,
            BackColor = PresenceTheme.GlassDark, BorderColor = PresenceTheme.Border, Anchor = preview.Anchor };
        overview.Controls.Add(modelRow);
        modelRow.Controls.Add(new TerminalTile { Location = new Point(13, 11), Size = new Size(29, 29) });
        AddLabel(modelRow, "Current model", 51, 10, 110, 31, 9F, PresenceTheme.Secondary);
        modelStatus = AddLabel(modelRow, "Waiting", 165, 10, 150, 31, 9F, PresenceTheme.Muted, FontStyle.Bold);
        modelValue = AddLabel(modelRow, "No active model", 323, 10, 396, 31, 10F, PresenceTheme.Accent, FontStyle.Bold);
        modelValue.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        modelValue.TextAlign = ContentAlignment.MiddleRight;

        appearance = new RoundedSurface { Location = overview.Location, Size = new Size(736, 277), CornerRadius = SurfaceRadius,
            BackColor = PresenceTheme.Surface, BorderColor = PresenceTheme.Border, Frosted = true,
            GlassTop = Color.FromArgb(26, 39, 64), GlassBottom = PresenceTheme.GlassDark,
            Anchor = overview.Anchor, Visible = false };
        readingColumn.Controls.Add(appearance);
        modelSwitch = AddSetting(appearance, "Show model name", "Include the active model in your Discord card.", "showModel", 13);
        animationSwitch = AddSetting(appearance, "Animated artwork", "Use artwork that changes with Codex activity.", "animated", 78);
        classicSwitch = AddSetting(appearance, "Compact token card", "Show fresh tokens and cache usage on two lines.", "classic", 143);
        startupSwitch = AddSetting(appearance, "Launch at Windows sign-in", "Start Codex Presence in the system tray.", "startup", 208);

        var footer = new Panel { Location = new Point(0, 641), Size = new Size(736, 67), BackColor = Color.Transparent,
            Anchor = AnchorStyles.Bottom | AnchorStyles.Left | AnchorStyles.Right };
        readingColumn.Controls.Add(footer);
        AddDivider(footer, 0, 0, 736);
        var footerHint = AddLabel(footer, "Prompts and file paths stay on this device.", 1, 5, 736, 20, 9F, PresenceTheme.Secondary);
        footerHint.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        var reconnect = new RoundedButton { Text = "Reconnect Discord", Location = new Point(551, 27), Size = new Size(185, 39),
            Anchor = AnchorStyles.Top | AnchorStyles.Right };
        reconnect.Click += (sender, args) => changeSetting("reconnect", true);
        footer.Controls.Add(reconnect);
        pauseButton = new RoundedButton { Text = "Pause sharing", Location = new Point(0, 27), Size = new Size(178, 39), Primary = true };
        pauseButton.Click += (sender, args) => { changeSetting("paused", !readView().Paused); RefreshView(); };
        footer.Controls.Add(pauseButton);

        refreshTimer = new System.Windows.Forms.Timer { Interval = 500 };
        refreshTimer.Tick += (sender, args) => RefreshView();
        Shown += (sender, args) => RefreshView();
        Layout += (sender, args) => LayoutReadingColumn();
        usageRow.SizeChanged += (sender, args) => LayoutUsageRow();
        ResumeLayout(true);
        LayoutReadingColumn();
        LayoutUsageRow();
        SelectPage(false);
    }

    private const int SurfaceRadius = 21;

    private void LayoutReadingColumn()
    {
        float scale = DeviceDpi / 96F;
        int edge = (int)Math.Round(30 * scale);
        int mainWidth = ClientSize.Width - sidebar.Width;
        int width = Math.Min((int)Math.Round(1050 * scale), Math.Max(0, mainWidth - edge * 2));
        readingColumn.SetBounds(sidebar.Width + (mainWidth - width) / 2, 0, width, ClientSize.Height);
    }

    private void LayoutUsageRow()
    {
        int gap = (int)Math.Round(12 * DeviceDpi / 96F);
        int count = usageRow.Controls.Count;
        int usable = Math.Max(0, usageRow.ClientSize.Width - gap * (count - 1));
        for (int index = 0; index < count; index++)
        {
            int left = usable * index / count;
            int width = usable * (index + 1) / count - left;
            usageRow.Controls[index].SetBounds(left + gap * index, 0, width, usageRow.ClientSize.Height);
        }
    }

    private void SelectPage(bool settings)
    {
        settingsSelected = settings;
        overview.Visible = !settings;
        appearance.Visible = settings;
        overviewNav.Selected = !settings;
        appearanceNav.Selected = settings;
        breadcrumb.Text = settings ? "PRESENCE SETTINGS" : "DISCORD RICH PRESENCE";
        title.Text = settings ? "Display" : "Activity";
        titleAccent.Text = settings ? "settings" : "in Codex";
        title.Width = TextRenderer.MeasureText(title.Text, title.Font).Width + (int)Math.Ceiling(12 * DeviceDpi / 96F);
        titleAccent.Left = title.Right + (int)Math.Round(3 * DeviceDpi / 96F);
        RefreshView();
    }

    private SettingSwitch AddSetting(Control parent, string label, string description, string key, int y)
    {
        var name = AddLabel(parent, label, 22, y + 5, 564, 25, 11F, PresenceTheme.Foreground, FontStyle.Bold);
        var explanation = AddLabel(parent, description, 22, y + 31, 564, 21, 9F, PresenceTheme.Secondary);
        name.Anchor = explanation.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        var toggle = new SettingSwitch { AccessibleName = label, Location = new Point(612, y + 10), Size = new Size(102, 40),
            ForeColor = PresenceTheme.Foreground,
            Anchor = AnchorStyles.Top | AnchorStyles.Right };
        toggle.CheckedChanged += (sender, args) =>
        {
            if (!refreshing) { changeSetting(key, toggle.Checked); RefreshView(); }
        };
        parent.Controls.Add(toggle);
        if (key != "startup") AddDivider(parent, 22, y + 61, 692);
        return toggle;
    }

    private static void AddDivider(Control parent, int x, int y, int width)
    {
        parent.Controls.Add(new Panel { Location = new Point(x, y), Size = new Size(width, 1),
            BackColor = PresenceTheme.Border, Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right });
    }

    private static Label AddLabel(Control parent, string text, int x, int y, int width, int height, float size,
        Color color, FontStyle style = FontStyle.Regular, string fontFamily = PresenceTheme.FontFamily)
    {
        var label = new Label { Text = text, Location = new Point(x, y), Size = new Size(width, height),
            Font = new Font(fontFamily, size, style), ForeColor = color,
            BackColor = Color.Transparent, AutoEllipsis = true, TextAlign = ContentAlignment.MiddleLeft };
        parent.Controls.Add(label);
        return label;
    }

    private void RefreshView()
    {
        PresenceView view = readView();
        if (view == null) return;
        refreshing = true;
        try
        {
            connection.Text = view.Paused ? PresenceConnectionStatus.Paused : view.Connection ?? PresenceConnectionStatus.Connecting;
            bool connected = !view.Paused && connection.Text == PresenceConnectionStatus.Connected;
            bool waitingForCodex = connection.Text == PresenceConnectionStatus.WaitingForCodex;
            statusDot.Active = connected;
            previewStatus.Text = view.Paused ? "Paused" : connected ? "Sharing live" : waitingForCodex ? "Waiting for Codex" : "Not connected";
            previewStatus.ForeColor = connected ? PresenceTheme.Green : PresenceTheme.Secondary;
            subtitle.Text = settingsSelected ? "Choose what appears on Discord and how Presence starts. Changes save automatically."
                : view.Paused ? "Sharing is paused. You can still preview your activity card."
                : connected ? "This is the activity shown on your Discord profile."
                : waitingForCodex ? "Open Codex to start previewing your activity."
                : "Your card will appear on Discord when the desktop app connects.";
            details.Text = view.Details ?? "Waiting for Codex";
            state.Text = view.State ?? String.Empty;
            pauseButton.Text = view.Paused ? "Resume sharing" : "Pause sharing";
            elapsed.Visible = !view.Paused;
            pausedNotice.Visible = view.Paused;
            if (view.StartedAt > 0)
            {
                TimeSpan duration = DateTimeOffset.UtcNow - DateTimeOffset.FromUnixTimeSeconds(view.StartedAt);
                if (duration < TimeSpan.Zero) duration = TimeSpan.Zero;
                elapsed.Text = String.Format("Elapsed  ·  {0:00}:{1:00}:{2:00}", (long)duration.TotalHours, duration.Minutes, duration.Seconds);
            }
            else elapsed.Text = "Elapsed  ·  —";
            UpdateUsage(view);
            modelValue.Text = String.IsNullOrEmpty(view.Model) ? "No active model" : view.Model;
            modelStatus.Text = view.Paused ? "Sharing paused" : PresenceCard.PhaseLabel(view.Phase);
            modelStatus.ForeColor = connected ? PresenceTheme.Green : PresenceTheme.Muted;
            modelSwitch.Checked = view.ShowModel;
            animationSwitch.Checked = view.Animated;
            classicSwitch.Checked = view.Classic;
            startupSwitch.Checked = view.Startup;
            Image image = view.Animated ? PresenceArtwork.GetImage(view.Phase ?? "idle") : null;
            if (!Object.ReferenceEquals(artwork.Image, image)) artwork.Image = image;
            artwork.Visible = image != null;
            fallbackArtwork.Visible = image == null;
        }
        finally { refreshing = false; }
    }

    private void UpdateUsage(PresenceView view)
    {
        bool hasTurn = view.HasUsage && view.LastTurnTokens > 0;
        double? freshShare = hasTurn ? (double)view.FreshTokens / view.LastTurnTokens : (double?)null;
        double? cacheShare = hasTurn ? (double)view.CachedTokens / view.LastTurnTokens : (double?)null;
        freshCard.SetValues(view.HasUsage ? PresenceCard.FormatCount(view.FreshTokens) : "—",
            view.HasUsage ? "Excluding cached tokens" : "No turn recorded", freshShare, "Share of last turn");
        cacheCard.SetValues(view.HasUsage ? (view.CacheLabel ?? "").Replace(" from cache", "") : "—",
            view.HasUsage ? PresenceCard.FormatCount(view.CachedTokens) + " cached" : "No turn recorded", cacheShare, "Share of last turn");
        contextCard.SetValues(view.ContextTokens.HasValue ? PresenceCard.FormatCount(view.ContextTokens.Value) : "—",
            view.ContextWindow.HasValue ? "of " + PresenceCard.FormatCount(view.ContextWindow.Value) + " capacity" : "Capacity unavailable",
            view.ContextRatio, "Share of context window");
        double? sessionShare = hasTurn && view.SessionTokens > 0 && view.LastTurnTokens <= view.SessionTokens
            ? (double)view.LastTurnTokens / view.SessionTokens.Value : (double?)null;
        string sessionDetail = sessionShare.HasValue ? sessionShare.Value.ToString("P0", System.Globalization.CultureInfo.InvariantCulture) + " from last turn"
            : view.SessionTokens.HasValue ? "Includes cached tokens" : "Total unavailable";
        sessionCard.SetValues(view.SessionTokens.HasValue ? PresenceCard.FormatCount(view.SessionTokens.Value) : "—",
            sessionDetail, sessionShare, "Last turn share of session");
    }

    protected override void OnPaintBackground(PaintEventArgs args)
    {
        if (ClientSize.Width < 1 || ClientSize.Height < 1) return;
        PaintCanvas(args.Graphics, ClientRectangle, args.ClipRectangle);
    }

    internal static void PaintCanvas(Graphics graphics, Rectangle canvas, Rectangle clip)
    {
        using (var fill = new SolidBrush(PresenceTheme.Background)) graphics.FillRectangle(fill, clip);
        var glowBounds = new Rectangle(canvas.X - canvas.Width / 5, canvas.Y - canvas.Height / 2,
            canvas.Width * 3 / 2, canvas.Height * 3 / 2);
        using (var shape = new GraphicsPath())
        {
            shape.AddEllipse(glowBounds);
            using (var glow = new PathGradientBrush(shape))
            {
                glow.CenterPoint = new PointF(canvas.X + canvas.Width * .63F, canvas.Y + canvas.Height * .06F);
                glow.CenterColor = Color.FromArgb(36, 57, 95);
                glow.SurroundColors = new[] { Color.FromArgb(0, 36, 57, 95) };
                graphics.FillPath(glow, shape);
            }
        }
    }

    protected override void OnHandleCreated(EventArgs args)
    {
        base.OnHandleCreated(args);
        // Windows DWM cosmetics affect only this window's title bar.
        try
        {
            int dark = 1;
            DwmSetWindowAttribute(Handle, 20, ref dark, sizeof(int));
            int caption = ColorTranslator.ToWin32(PresenceTheme.Background);
            DwmSetWindowAttribute(Handle, 35, ref caption, sizeof(int));
        }
        catch (DllNotFoundException) { }
        catch (EntryPointNotFoundException) { }
    }

    [DllImport("dwmapi.dll", PreserveSig = true)]
    private static extern int DwmSetWindowAttribute(IntPtr window, int attribute, ref int value, int size);

    protected override void OnVisibleChanged(EventArgs args)
    {
        base.OnVisibleChanged(args);
        if (refreshTimer != null) refreshTimer.Enabled = Visible;
        if (Visible && refreshTimer != null) RefreshView();
    }

    protected override void OnFormClosing(FormClosingEventArgs args)
    {
        if (args.CloseReason == CloseReason.UserClosing) { args.Cancel = true; Hide(); }
        base.OnFormClosing(args);
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing)
        {
            if (refreshTimer != null) refreshTimer.Dispose();
            if (artwork != null) artwork.Image = null;
        }
        base.Dispose(disposing);
    }
}

internal sealed class NavigationButton : GlassButton
{
    private readonly string kind;
    public bool Selected
    {
        get { return Motion.IsSelected; }
        set { Motion.Select(value); }
    }

    public NavigationButton(string text, string kind)
    {
        Text = text;
        this.kind = kind;
        Font = new Font(PresenceTheme.FontFamily, 9.5F, FontStyle.Bold);
    }

    protected override void OnPaint(PaintEventArgs args)
    {
        PresenceControlPaint.Backdrop(this, args);
        if (Width < 6 || Height < 6) return;
        Graphics graphics = args.Graphics;
        graphics.SmoothingMode = SmoothingMode.AntiAlias;
        float scale = DeviceDpi / 96F;
        Rectangle face = PresenceControlPaint.Face(ClientRectangle, scale, Motion);
        float opacity = Math.Max(Motion.Selection, Math.Max(Motion.Hover * .75F, Motion.Press));
        if (opacity > 0)
        {
            Color top = PresenceControlPaint.Mix(PresenceTheme.GlassLight, PresenceTheme.Selected, Motion.Selection);
            top = PresenceControlPaint.Mix(top, PresenceTheme.Hover, Motion.Hover * .35F);
            Color bottom = PresenceControlPaint.Mix(PresenceTheme.GlassDark, PresenceTheme.Surface, Motion.Selection);
            using (var shape = RoundedSurface.Round(face, (int)(12 * scale)))
            {
                PresenceControlPaint.Glass(graphics, shape, face, PresenceControlPaint.Alpha(top, opacity),
                    PresenceControlPaint.Alpha(bottom, opacity), PresenceControlPaint.Alpha(PresenceTheme.Border, opacity), true);
                if (!Motion.Reduced)
                    PresenceControlPaint.Spotlight(graphics, shape, face, Motion.Pointer, Motion.Hover * (1F - Motion.Press * .6F));
            }
        }
        if (Motion.Selection > 0F)
        {
            int markerWidth = Math.Max(2, (int)Math.Round(3 * scale));
            int markerHeight = face.Height - (int)Math.Round(16 * scale);
            if (markerHeight > 0)
            {
                var marker = new Rectangle(face.Left + (int)Math.Round(2 * scale), face.Top + (face.Height - markerHeight) / 2,
                    markerWidth, markerHeight);
                using (var rail = RoundedSurface.Round(marker, markerWidth / 2))
                using (var fill = new SolidBrush(PresenceControlPaint.Alpha(PresenceTheme.Accent, Motion.Selection)))
                    graphics.FillPath(fill, rail);
            }
        }

        using (var pen = new Pen(Selected && Enabled ? PresenceTheme.Accent : PresenceTheme.Muted, 1.45F * scale))
        {
            float x = face.Left + 10 * scale, y = face.Top + face.Height / 2F - 7 * scale, step = 14 * scale;
            if (kind == "overview")
            {
                using (var outline = RoundedSurface.Round(new Rectangle((int)x, (int)y, (int)step, (int)step), (int)(2.5F * scale)))
                    graphics.DrawPath(pen, outline);
                graphics.DrawLine(pen, x, y + step * .42F, x + step, y + step * .42F);
            }
            else
            {
                graphics.DrawLine(pen, x, y + 3 * scale, x + step, y + 3 * scale);
                graphics.DrawLine(pen, x, y + 11 * scale, x + step, y + 11 * scale);
                using (var handle = new SolidBrush(pen.Color))
                {
                    graphics.FillEllipse(handle, x + 3 * scale, y + .5F * scale, 5 * scale, 5 * scale);
                    graphics.FillEllipse(handle, x + 8 * scale, y + 8.5F * scale, 5 * scale, 5 * scale);
                }
            }
        }
        Rectangle text = Rectangle.FromLTRB(face.Left + (int)(32 * scale), face.Top, face.Right - (int)(5 * scale), face.Bottom);
        TextRenderer.DrawText(graphics, Text, Font, text,
            !Enabled ? PresenceTheme.Muted : Selected ? PresenceTheme.Foreground : PresenceTheme.Secondary,
            PresenceControlPaint.TextFlags);
        if (Focused && ShowFocusCues) PresenceControlPaint.Focus(graphics, face, DeviceDpi, PresenceTheme.Focus);
    }
}

internal abstract class GlassButton : Button
{
    protected readonly PresenceMotion Motion;

    protected GlassButton()
    {
        SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer |
            ControlStyles.ResizeRedraw | ControlStyles.Opaque, true);
        BackColor = PresenceTheme.Background;
        FlatStyle = FlatStyle.Flat;
        FlatAppearance.BorderSize = 0;
        Cursor = Cursors.Hand;
        UseVisualStyleBackColor = false;
        Motion = new PresenceMotion(this, true);
    }

}

internal sealed class RoundedButton : GlassButton
{
    public bool Primary;

    public RoundedButton()
    {
        Font = new Font(PresenceTheme.FontFamily, 9.5F, FontStyle.Bold);
    }

    protected override void OnPaint(PaintEventArgs args)
    {
        PresenceControlPaint.Backdrop(this, args);
        if (Width < 6 || Height < 6) return;
        Graphics graphics = args.Graphics;
        graphics.SmoothingMode = SmoothingMode.AntiAlias;
        float scale = DeviceDpi / 96F;
        Rectangle face = PresenceControlPaint.Face(ClientRectangle, scale, Motion);
        bool accent = Primary && Enabled;
        Color top = !Enabled ? PresenceTheme.Surface : accent ? PresenceTheme.Accent : PresenceTheme.GlassLight;
        Color bottom = !Enabled ? PresenceTheme.GlassDark : accent ? PresenceTheme.AccentStrong : PresenceTheme.GlassDark;
        top = PresenceControlPaint.Mix(top, accent ? Color.White : PresenceTheme.Hover, Motion.Hover * .25F);
        top = PresenceControlPaint.Mix(top, PresenceTheme.Pressed, Motion.Press * .22F);
        bottom = PresenceControlPaint.Mix(bottom, PresenceTheme.Pressed, Motion.Press * .22F);
        Color rim = accent ? PresenceControlPaint.Mix(PresenceTheme.Accent, Color.White, .42F) : PresenceTheme.Border;
        int radius = Math.Max(4, (int)(11 * scale));
        using (var shape = RoundedSurface.Round(face, radius))
        {
            Rectangle shadowBounds = face;
            shadowBounds.Y += Math.Max(1, (int)Math.Round(scale));
            using (var shadow = RoundedSurface.Round(shadowBounds, radius))
            using (var tint = new SolidBrush(Color.FromArgb((int)(64 + (accent ? 36 : 16) * Motion.Hover),
                accent ? PresenceTheme.AccentStrong : Color.Black)))
                graphics.FillPath(tint, shadow);
            PresenceControlPaint.Glass(graphics, shape, face, top, bottom, rim, true);
            if (!Motion.Reduced)
                PresenceControlPaint.Spotlight(graphics, shape, face, Motion.Pointer, Motion.Hover * (1F - Motion.Press));
        }
        TextRenderer.DrawText(graphics, Text, Font, face,
            !Enabled ? PresenceTheme.Muted : accent ? PresenceTheme.AccentInk : PresenceTheme.Foreground,
            PresenceControlPaint.TextFlags | TextFormatFlags.HorizontalCenter);
        if (Focused && ShowFocusCues)
            PresenceControlPaint.Focus(graphics, face, DeviceDpi, accent ? PresenceTheme.AccentInk : PresenceTheme.Focus);
    }
}

internal sealed class SettingSwitch : CheckBox
{
    private readonly PresenceMotion motion;
    public string OnText = "On";
    public string OffText = "Off";

    public SettingSwitch()
    {
        SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer |
            ControlStyles.ResizeRedraw | ControlStyles.Opaque, true);
        BackColor = PresenceTheme.Background;
        AutoSize = false;
        Font = new Font(PresenceTheme.FontFamily, 9F);
        Cursor = Cursors.Hand;
        motion = new PresenceMotion(this, false);
    }

    protected override void OnPaint(PaintEventArgs args)
    {
        PresenceControlPaint.Backdrop(this, args);
        if (Width < 6 || Height < 6) return;
        Graphics graphics = args.Graphics;
        graphics.SmoothingMode = SmoothingMode.AntiAlias;
        float scale = DeviceDpi / 96F;
        int width = (int)(36 * scale), height = (int)(22 * scale);
        Rectangle face = PresenceControlPaint.Face(ClientRectangle, scale, motion);
        var track = new Rectangle(face.Left + (int)(2 * scale), face.Top + (face.Height - height) / 2, width, height);
        float selected = Enabled ? motion.Selection : 0F;
        Color top = PresenceControlPaint.Mix(PresenceTheme.GlassLight, PresenceTheme.Accent, selected);
        Color bottom = PresenceControlPaint.Mix(PresenceTheme.GlassDark, PresenceTheme.AccentStrong, selected);
        top = PresenceControlPaint.Mix(top, Color.White, motion.Hover * .14F);
        bottom = PresenceControlPaint.Mix(bottom, PresenceTheme.Pressed, motion.Press * .23F);
        using (var shape = RoundedSurface.Round(track, height / 2))
        {
            PresenceControlPaint.Glass(graphics, shape, track, top, bottom,
                PresenceControlPaint.Mix(PresenceTheme.Border, PresenceTheme.Accent, selected), true);
        }

        int padding = (int)(3 * scale);
        float diameter = height - padding * 2 - (motion.Reduced ? 0F : motion.Press * scale);
        float thumb = track.Left + padding + (width - padding * 2 - diameter) * motion.Selection;
        Color thumbColor = PresenceControlPaint.Mix(PresenceTheme.Foreground, PresenceTheme.AccentInk, selected);
        using (var brush = new SolidBrush(Enabled ? thumbColor : PresenceTheme.Muted))
            graphics.FillEllipse(brush, thumb, track.Top + (height - diameter) / 2F, diameter, diameter);
        int textLeft = track.Right + (int)(8 * scale);
        TextRenderer.DrawText(graphics, Checked ? OnText : OffText, Font, Rectangle.FromLTRB(textLeft, face.Top, face.Right, face.Bottom),
            Enabled ? PresenceTheme.Secondary : PresenceTheme.Muted, PresenceControlPaint.TextFlags);
        if (Focused && ShowFocusCues) PresenceControlPaint.Focus(graphics, ClientRectangle, DeviceDpi, PresenceTheme.Focus);
    }

    protected override void OnCheckedChanged(EventArgs args)
    {
        if (motion != null) motion.Select(Checked);
        base.OnCheckedChanged(args);
    }
}

internal sealed class PresenceMotion
{
    private const int ClientAreaAnimation = 0x1042;
    private readonly Control owner;
    private readonly Timer timer;
    private bool hovering, mousePressed, keyPressed, selected;
    private float hoverFrom, pressFrom, selectionFrom;
    private float hoverTo, pressTo, selectionTo;
    private int startedAt, duration;

    public float Hover { get; private set; }
    public float Press { get; private set; }
    public float Selection { get; private set; }
    public Point Pointer { get; private set; }
    public bool Reduced { get; private set; }
    public bool IsSelected { get { return selected; } }

    public PresenceMotion(Control owner, bool respondsToEnter)
    {
        this.owner = owner;
        Reduced = !AnimationEnabled();
        timer = new Timer { Interval = 15 };
        timer.Tick += Tick;
        owner.Disposed += (sender, args) => timer.Dispose();
        owner.MouseEnter += (sender, args) =>
        {
            hovering = true;
            Pointer = owner.PointToClient(Cursor.Position);
            Update();
        };
        owner.MouseMove += (sender, args) =>
        {
            Pointer = args.Location;
            if (hovering && owner.Enabled && !Reduced) owner.Invalidate();
        };
        owner.MouseLeave += (sender, args) =>
        {
            hovering = false;
            mousePressed = false;
            Update();
        };
        owner.MouseDown += (sender, args) =>
        {
            if (args.Button != MouseButtons.Left) return;
            mousePressed = true;
            Pointer = args.Location;
            Update();
        };
        owner.MouseUp += (sender, args) =>
        {
            if (args.Button != MouseButtons.Left) return;
            mousePressed = false;
            Update();
        };
        owner.MouseCaptureChanged += (sender, args) =>
        {
            if (!owner.Capture && mousePressed)
            {
                mousePressed = false;
                Update();
            }
        };
        owner.KeyDown += (sender, args) =>
        {
            if (args.KeyCode != Keys.Space && (!respondsToEnter || args.KeyCode != Keys.Enter)) return;
            keyPressed = true;
            Update();
        };
        owner.KeyUp += (sender, args) =>
        {
            if (args.KeyCode != Keys.Space && (!respondsToEnter || args.KeyCode != Keys.Enter)) return;
            keyPressed = false;
            Update();
        };
        owner.GotFocus += (sender, args) => owner.Invalidate();
        owner.LostFocus += (sender, args) => { keyPressed = false; Update(); };
        owner.EnabledChanged += (sender, args) => { mousePressed = keyPressed = false; Update(); };
        owner.VisibleChanged += (sender, args) =>
        {
            if (!owner.Visible) { hovering = mousePressed = keyPressed = false; Update(); }
        };
    }

    public void Select(bool value)
    {
        if (selected == value) return;
        selected = value;
        Update();
    }

    private void Update()
    {
        float hover = owner.Enabled && hovering ? 1F : 0F;
        float press = owner.Enabled && (mousePressed || keyPressed) ? 1F : 0F;
        float nextSelection = selected ? 1F : 0F;
        Reduced = !AnimationEnabled();
        if (Reduced || !owner.Visible || !owner.IsHandleCreated)
        {
            timer.Stop();
            Hover = hoverTo = hover;
            Press = pressTo = press;
            Selection = selectionTo = nextSelection;
        }
        else if (hover != hoverTo || press != pressTo || nextSelection != selectionTo)
        {
            duration = press > pressTo ? 150 : press < pressTo ? 220 : 180;
            hoverFrom = Hover;
            pressFrom = Press;
            selectionFrom = Selection;
            hoverTo = hover;
            pressTo = press;
            selectionTo = nextSelection;
            startedAt = Environment.TickCount;
            timer.Start();
        }
        owner.Invalidate();
    }

    private void Tick(object sender, EventArgs args)
    {
        float elapsed = unchecked(Environment.TickCount - startedAt);
        float progress = Math.Min(1F, elapsed / duration);
        float remainder = 1F - progress;
        float eased = 1F - remainder * remainder * remainder;
        Hover = hoverFrom + (hoverTo - hoverFrom) * eased;
        Press = pressFrom + (pressTo - pressFrom) * eased;
        Selection = selectionFrom + (selectionTo - selectionFrom) * eased;
        if (progress >= 1F) timer.Stop();
        owner.Invalidate();
    }

    internal static bool AnimationEnabled()
    {
        bool enabled;
        return !SystemInformation.HighContrast &&
            (!SystemParametersInfo(ClientAreaAnimation, 0, out enabled, 0) || enabled);
    }

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool SystemParametersInfo(int action, int parameter, [MarshalAs(UnmanagedType.Bool)] out bool value, int flags);
}

internal static class PresenceControlPaint
{
    public const TextFormatFlags TextFlags = TextFormatFlags.VerticalCenter | TextFormatFlags.SingleLine |
        TextFormatFlags.EndEllipsis | TextFormatFlags.NoPrefix | TextFormatFlags.PreserveGraphicsClipping |
        TextFormatFlags.PreserveGraphicsTranslateTransform;

    // Paint only color layers. WinForms transparent button painting can copy adjacent controls.
    public static void Backdrop(Control control, PaintEventArgs args)
    {
        var surface = control.Parent as RoundedSurface;
        if (surface != null)
        {
            using (var fill = new SolidBrush(surface.BackColor)) args.Graphics.FillRectangle(fill, args.ClipRectangle);
            surface.PaintGlass(args.Graphics, new Rectangle(-control.Left, -control.Top, surface.Width - 1, surface.Height - 1));
            return;
        }

        var offset = Point.Empty;
        Control ancestor = control;
        while (ancestor.Parent != null && !(ancestor is PresenceWindow))
        {
            offset.Offset(ancestor.Location);
            ancestor = ancestor.Parent;
        }
        if (ancestor is PresenceWindow)
        {
            PresenceWindow.PaintCanvas(args.Graphics, new Rectangle(new Point(-offset.X, -offset.Y), ancestor.ClientSize), args.ClipRectangle);
            return;
        }
        using (var fill = new SolidBrush(control.BackColor)) args.Graphics.FillRectangle(fill, args.ClipRectangle);
    }

    public static Color Mix(Color from, Color to, float amount)
    {
        return Color.FromArgb((int)(from.A + (to.A - from.A) * amount), (int)(from.R + (to.R - from.R) * amount),
            (int)(from.G + (to.G - from.G) * amount), (int)(from.B + (to.B - from.B) * amount));
    }

    public static Color Alpha(Color color, float opacity)
    {
        return Color.FromArgb((int)(color.A * opacity), color);
    }

    public static Rectangle Face(Rectangle bounds, float scale, PresenceMotion motion)
    {
        Rectangle face = Rectangle.FromLTRB(1, 2, bounds.Right - 2, bounds.Bottom - 3);
        if (!motion.Reduced)
        {
            int x = (int)Math.Round(face.Width * .018F * motion.Press);
            int y = (int)Math.Round(face.Height * .022F * motion.Press);
            face.Inflate(-x, -y);
            float displacement = (motion.Press - motion.Hover * (1F - motion.Press)) * scale;
            face.Offset(0, (int)Math.Round(displacement));
        }
        return face;
    }

    public static void Glass(Graphics graphics, GraphicsPath shape, Rectangle bounds, Color top, Color bottom, Color border, bool highlight)
    {
        using (var brush = new LinearGradientBrush(bounds, top, bottom, 116F))
            graphics.FillPath(brush, shape);
        using (var stroke = new LinearGradientBrush(bounds, highlight ? Alpha(PresenceTheme.TopLight, border.A / 255F) : border, border, 90F))
        using (var pen = new Pen(stroke))
            graphics.DrawPath(pen, shape);
    }

    public static void Spotlight(Graphics graphics, GraphicsPath shape, Rectangle bounds, Point pointer, float intensity)
    {
        if (intensity < .025F) return;
        float radius = Math.Max(bounds.Height, bounds.Width * .36F);
        using (var beam = new GraphicsPath())
        {
            beam.AddEllipse(pointer.X - radius, pointer.Y - radius, radius * 2F, radius * 2F);
            using (var light = new PathGradientBrush(beam))
            {
                light.CenterPoint = pointer;
                light.CenterColor = Color.FromArgb((int)(38 * intensity), Color.White);
                light.SurroundColors = new[] { Color.FromArgb(0, Color.White) };
                GraphicsState state = graphics.Save();
                graphics.SetClip(shape, CombineMode.Intersect);
                graphics.FillPath(light, beam);
                graphics.Restore(state);
            }
        }
    }

    public static void Focus(Graphics graphics, Rectangle bounds, int dpi, Color color)
    {
        float scale = dpi / 96F;
        int inset = Math.Max(3, (int)Math.Round(3 * scale));
        bounds.Inflate(-inset, -inset);
        if (bounds.Width <= 0 || bounds.Height <= 0) return;
        using (var shape = RoundedSurface.Round(bounds, (int)(7 * scale)))
        using (var pen = new Pen(color, Math.Max(1.4F, 1.25F * scale))) graphics.DrawPath(pen, shape);
    }
}

internal sealed class RoundedSurface : Panel
{
    public int CornerRadius = 12;
    public Color BorderColor = PresenceTheme.Border;
    public bool Frosted;
    public Color? GlassTop, GlassBottom;

    public RoundedSurface()
    {
        SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer |
            ControlStyles.ResizeRedraw, true);
    }

    protected override void OnPaintBackground(PaintEventArgs args)
    {
        Graphics graphics = args.Graphics;
        if (Parent == null)
        {
            using (var fill = new SolidBrush(BackColor)) graphics.FillRectangle(fill, args.ClipRectangle);
        }
        else
        {
            GraphicsState state = graphics.Save();
            graphics.TranslateTransform(-Left, -Top);
            Rectangle clip = args.ClipRectangle;
            clip.Offset(Left, Top);
            InvokePaintBackground(Parent, new PaintEventArgs(graphics, clip));
            graphics.Restore(state);
        }
        PaintGlass(graphics, new Rectangle(0, 0, Width - 1, Height - 1));
    }

    internal void PaintGlass(Graphics graphics, Rectangle bounds)
    {
        if (bounds.Width < 1 || bounds.Height < 1) return;
        graphics.SmoothingMode = SmoothingMode.AntiAlias;
        using (var shape = Round(bounds, (int)(CornerRadius * DeviceDpi / 96F)))
        {
            Color top = GlassTop ?? (Frosted ? PresenceTheme.GlassLight : BackColor);
            Color bottom = GlassBottom ?? (Frosted ? PresenceTheme.GlassDark : BackColor);
            PresenceControlPaint.Glass(graphics, shape, bounds, top, bottom, BorderColor, Frosted);
        }
    }

    public static GraphicsPath Round(Rectangle rectangle, int radius)
    {
        int diameter = Math.Max(2, Math.Min(radius * 2, Math.Min(rectangle.Width, rectangle.Height)));
        var path = new GraphicsPath();
        path.AddArc(rectangle.Left, rectangle.Top, diameter, diameter, 180, 90);
        path.AddArc(rectangle.Right - diameter, rectangle.Top, diameter, diameter, 270, 90);
        path.AddArc(rectangle.Right - diameter, rectangle.Bottom - diameter, diameter, diameter, 0, 90);
        path.AddArc(rectangle.Left, rectangle.Bottom - diameter, diameter, diameter, 90, 90);
        path.CloseFigure();
        return path;
    }
}

internal sealed class StatusDot : Control
{
    private bool active;
    public bool Active { get { return active; } set { if (active != value) { active = value; Invalidate(); } } }

    public StatusDot()
    {
        SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer |
            ControlStyles.SupportsTransparentBackColor, true);
        BackColor = Color.Transparent;
    }

    protected override void OnPaint(PaintEventArgs args)
    {
        args.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
        using (var brush = new SolidBrush(active ? PresenceTheme.Green : PresenceTheme.Muted))
            args.Graphics.FillEllipse(brush, 0, 0, Width - 1, Height - 1);
    }
}

internal sealed class TerminalTile : Control
{
    public bool Framed = true;

    public TerminalTile()
    {
        SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer |
            ControlStyles.SupportsTransparentBackColor, true);
        BackColor = Color.Transparent;
        AccessibleName = "Codex icon";
    }

    protected override void OnPaint(PaintEventArgs args)
    {
        if (Width < 2 || Height < 2) return;
        Graphics graphics = args.Graphics;
        graphics.SmoothingMode = SmoothingMode.AntiAlias;
        if (Framed)
        {
            var bounds = new Rectangle(0, 0, Width - 1, Height - 1);
            using (var shape = RoundedSurface.Round(bounds, Math.Max(4, Width / 5)))
                PresenceControlPaint.Glass(graphics, shape, bounds, PresenceTheme.Hover, PresenceTheme.GlassDark, PresenceTheme.Border, true);
        }
        using (var pen = new Pen(PresenceTheme.Accent, Math.Max(1.5F, Width / 30F)))
        {
            pen.StartCap = LineCap.Round;
            pen.EndCap = LineCap.Round;
            graphics.DrawLines(pen, new[] { new PointF(Width * .26F, Height * .32F),
                new PointF(Width * .44F, Height * .50F), new PointF(Width * .26F, Height * .68F) });
            graphics.DrawLine(pen, Width * .54F, Height * .68F, Width * .74F, Height * .68F);
        }
    }
}
