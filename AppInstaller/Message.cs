using Microsoft.Toolkit.Uwp.Notifications;

namespace AppInstaller
{
    public class Message
    {
        public Message(string message)
        {
            if (message == null)
            {
                var builder = new ToastContentBuilder()
                    .AddText("Something went wrong")
                    .AddText("Please try again later")
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "installed")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Installed successfully")
                    .AddText("Your app has been installed successfully")
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "uninstalled")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Uninstalled successfully")
                    .AddText("Your app has been uninstalled successfully")
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "updated")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Updated successfully")
                    .AddText("Your app has been updated successfully")
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "installing")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Installing started")
                    .AddText("Your app started installing")
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "uninstalling")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Uninstalling started")
                    .AddText("Your app started uninstalling")
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "updating")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Updating started")
                    .AddText("Your app started updating")
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else if (message == "error")
            {
                var builder = new ToastContentBuilder()
                    .AddText("Error")
                    .AddText("Something went wrong")
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
            else
            {
                var builder = new ToastContentBuilder()
                    .AddText("")
                    .AddText("")
                    .AddAudio(new Uri("ms-winsoundevent:Notification.Default"))
                    .AddAppLogoOverride(new Uri("Logo.png"));
            }
        }
    }
}
