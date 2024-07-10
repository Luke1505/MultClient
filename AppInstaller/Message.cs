using Microsoft.Toolkit.Uwp.Notifications;
using System.Collections.Generic;

namespace AppInstaller
{
    public class Message
    {
        private ToastContentBuilder? toast;

        private static readonly Dictionary<string, (string Title, string Body)> messages = new()
        {
            { null, ("App Installer", "An error occurred while installing {0}\nPlease try again later") },
            { "installing", ("App Installer", "Installing {0}\nPlease wait") },
            { "installed", ("App Installer", "{0} has been installed\nPlease wait") },
            { "failed", ("App Installer", "An error occurred while installing {0}\nPlease try again later") },
            { "uninstalling", ("App Installer", "Uninstalling {0}\nPlease wait") },
            { "uninstalled", ("App Installer", "{0} has been uninstalled\nPlease wait") },
            { "uninstallfailed", ("App Installer", "An error occurred while uninstalling {0}\nPlease try again later") },
            { "updating", ("App Installer", "Updating {0}\nPlease wait") },
            { "updated", ("App Installer", "{0} has been updated\nPlease wait") },
            { "updatefailed", ("App Installer", "An error occurred while updating {0}\nPlease try again later") },
            { "error", ("App Installer", "An error occurred while installing {0}\nPlease try again later") },
            { "", ("App Installer", "") }
        };

        public Message(string message, string programname)
        {
            if (messages.TryGetValue(message, out var text))
            {
                this.toast = new ToastContentBuilder()
                    .AddText(text.Title)
                    .AddText(string.Format(text.Body, programname));
            }
            else
            {
                this.toast = new ToastContentBuilder()
                    .AddText("App Installer")
                    .AddText("");
            }
        }

        public void Send()
        {
            toast?.SetToastScenario(ToastScenario.Default).Show();
        }
    }
}
