using Microsoft.Toolkit.Uwp.Notifications;

namespace AppInstaller
{
    public class Message
    {
        public Message(string message , string programname)
        {
            if (message == null)
            {
                var builder = new ToastContentBuilder()
                    .AddText("Something went wrong")
                    .AddText("Please try again later")
                    .SetToastDuration(ToastDuration.Short)
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "installed")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Installed successfully")
                    .AddText($"{programname} has been installed successfully")
                    .SetToastDuration(ToastDuration.Short)
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "uninstalled")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Uninstalled successfully")
                    .AddText($"{programname} has been uninstalled successfully")
                    .SetToastDuration(ToastDuration.Short)
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "updated")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Updated successfully")
                    .AddText($"{programname} has been updated successfully")
                    .SetToastDuration(ToastDuration.Short)
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "installing")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Installing started")
                    .AddText("Your app started installing")
                    .SetToastDuration(ToastDuration.Short)
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "uninstalling")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Uninstalling started")
                    .AddText("Your app started uninstalling")
                    .SetToastDuration(ToastDuration.Short)
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "updating")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Updating started")
                    .AddText("Your app started updating")
                    .SetToastDuration(ToastDuration.Short)
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "error")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Error")
                    .AddText("Something went wrong")
                    .SetToastDuration(ToastDuration.Short)
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else
            {
                var builder = new ToastContentBuilder()
                    .AddText("")
                    .AddText("")
                    .SetToastDuration(ToastDuration.Short)
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
        }
    }
}
