using Microsoft.Toolkit.Uwp.Notifications;
using Windows.UI.Notifications;

namespace AppInstaller
{
    public class Message
    {
        private ToastContent? content;

        public Message(string message, string programname)
        {
            if (message == null)
            {
                ToastContent content = new ToastContent()
                {
                    Visual = new ToastVisual()
                    {
                        BindingGeneric = new ToastBindingGeneric()
                        {
                            Children =
                            {
                                new AdaptiveText() { Text = "Something Happened" },
                                new AdaptiveText() { Text = "Please Contact the Program Support!" },
                                new AdaptiveProgressBar() { Value = 1 }
                            }
                        }
                    }
                };
                this.content = content;
            }
            else if (message == "installing")
            {
                ToastContent content = new ToastContent()
                {
                    Visual = new ToastVisual()
                    {
                        BindingGeneric = new ToastBindingGeneric()
                        {
                            Children =
                            {
                                new AdaptiveText() { Text = "Installing Program" },
                                new AdaptiveText() { Text = $"Installing {programname}" },
                                new AdaptiveProgressBar() { Value = 1 }
                            }
                        }
                    }
                };
                this.content = content;
            }
            else if (message == "uninstalling")
            {
                ToastContent content = new ToastContent()
                {
                    Visual = new ToastVisual()
                    {
                        BindingGeneric = new ToastBindingGeneric()
                        {
                            Children =
                            {
                                new AdaptiveText() { Text = "Uninstalling Program" },
                                new AdaptiveText() { Text = $"Uninstalling {programname}" },
                                new AdaptiveProgressBar() { Value = 1 }
                            }
                        }
                    }
                };
                this.content = content;
            }
            else if (message == "updating")
            {
                ToastContent content = new ToastContent()
                {
                    Visual = new ToastVisual()
                    {
                        BindingGeneric = new ToastBindingGeneric()
                        {
                            Children =
                            {
                                new AdaptiveText() { Text = "Updating Program" },
                                new AdaptiveText() { Text = $"Updating {programname}" },
                                new AdaptiveProgressBar() { Value = 1 }
                            }
                        }
                    }
                };
                this.content = content;
            }
            else if (message == "error")
            {
                ToastContent content = new ToastContent()
                {
                    Visual = new ToastVisual()
                    {
                        BindingGeneric = new ToastBindingGeneric()
                        {
                            Children =
                            {
                                new AdaptiveText() { Text = "Error" },
                                new AdaptiveText()
                                {
                                    Text = $"Error while tying to install {programname}"
                                },
                                new AdaptiveProgressBar() { Value = 1 }
                            }
                        }
                    }
                };
                this.content = content;
            }
            else
            {
                ToastContent content = new ToastContent()
                {
                    Visual = new ToastVisual()
                    {
                        BindingGeneric = new ToastBindingGeneric()
                        {
                            Children =
                            {
                                new AdaptiveText() { Text = "" },
                                new AdaptiveText() { Text = $"" }
                            }
                        }
                    }
                };
                this.content = content;
            }
        }

        public void Send()
        {
            if (content != null)
            {
                ToastNotificationManager
                    .CreateToastNotifier()
                    .Show(new ToastNotification(content.GetXml()));
            }
        }
    }
}
